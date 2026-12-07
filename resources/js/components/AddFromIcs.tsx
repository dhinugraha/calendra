import { useEffect, useState } from 'react';

import { AddToCalendar } from './AddToCalendar';
import { parseIcs, type ParsedIcsEvent } from '../lib/ics-parse';

function normalizeUrl(input: string): string {
    return /^https?:\/\//i.test(input) ? input : `https://${input}`;
}

type State =
    | { status: 'loading' }
    | { status: 'error'; message: string }
    | { status: 'loaded'; event: ParsedIcsEvent };

/**
 * Renders an "add to calendar" card for an arbitrary external `.ics` URL, entirely client-side —
 * no Calendra account, event record, or RSVP involved. Fetching a third-party URL from the browser
 * is subject to CORS: a host that doesn't send `Access-Control-Allow-Origin` can't be read this
 * way, which shows up here as a fetch failure with no further detail (the browser hides the
 * reason from JS either way, so the error message below covers the likely cause rather than a
 * precise diagnosis).
 */
export function AddFromIcs({ source }: { source: string }) {
    const [state, setState] = useState<State>({ status: 'loading' });
    const url = normalizeUrl(source);

    useEffect(() => {
        let cancelled = false;
        setState({ status: 'loading' });

        fetch(url)
            .then((response) => {
                if (!response.ok) throw new Error(`The server responded with ${response.status}.`);
                return response.text();
            })
            .then((text) => {
                if (cancelled) return;

                const [event] = parseIcs(text);
                if (!event) throw new Error('No event found in that file.');

                setState({ status: 'loaded', event });
            })
            .catch((error: unknown) => {
                if (cancelled) return;
                setState({
                    status: 'error',
                    message: error instanceof Error ? error.message : 'Something went wrong.',
                });
            });

        return () => {
            cancelled = true;
        };
    }, [url]);

    return (
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
            {state.status === 'loading' && <p className="text-sm text-ink-soft">Loading {url}…</p>}

            {state.status === 'error' && (
                <div>
                    <p className="text-sm font-semibold text-danger">Couldn't load this calendar file.</p>
                    <p className="mt-2 text-sm text-ink-soft">{state.message}</p>
                    <p className="mt-3 text-sm text-ink-soft">
                        This usually means the file's host doesn't allow other websites to read it directly
                        (a <span className="font-mono">CORS</span> restriction) — nothing is broken on your
                        end. You can still{' '}
                        <a href={url} className="font-semibold underline">
                            open the file directly
                        </a>{' '}
                        to download and import it by hand.
                    </p>
                </div>
            )}

            {state.status === 'loaded' && (
                <>
                    <h2 className="font-display text-lg font-bold">{state.event.title || 'Untitled event'}</h2>
                    <p className="mt-1 text-sm text-ink-soft">
                        {state.event.allDay
                            ? new Date(state.event.startAt).toLocaleDateString()
                            : new Date(state.event.startAt).toLocaleString()}
                    </p>
                    {state.event.location && <p className="mt-1 text-sm text-ink-soft">📍 {state.event.location}</p>}
                    {state.event.description && (
                        <p className="mt-3 whitespace-pre-wrap text-sm text-ink-soft">{state.event.description}</p>
                    )}

                    <h3 className="mb-2 mt-6 text-sm font-semibold">Add to calendar</h3>
                    <AddToCalendar
                        event={{
                            title: state.event.title,
                            description: state.event.description,
                            location: state.event.location,
                            allDay: state.event.allDay,
                            startAt: state.event.startAt,
                            endAt: state.event.endAt,
                            rrule: state.event.rrule,
                        }}
                        icsHref={url}
                    />
                </>
            )}
        </div>
    );
}
