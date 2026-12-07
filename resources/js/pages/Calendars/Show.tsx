import { Head, Link, usePage } from '@inertiajs/react';

import { DeleteButton } from '../../components/DeleteButton';
import { SubscribeForm } from '../../components/SubscribeForm';
import { AppLayout } from '../../layouts/AppLayout';
import { appleCalendarLink } from '../../lib/calendar-links';
import type { Auth, Calendar } from '../../types/models';

export default function Show({ calendar }: { calendar: Calendar }) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const isOwner = auth.user?.id === calendar.user_id;
    const events = calendar.events ?? [];

    const body = (
        <div className="mx-auto max-w-2xl">
            <div className="mb-5 flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: calendar.color }} />
                <h1 className="font-display text-2xl font-bold">{calendar.name}</h1>
            </div>

            {calendar.description && <p className="mb-5 text-sm text-ink-soft">{calendar.description}</p>}

            <div className="mb-6 flex flex-wrap items-center gap-3">
                <a
                    href={appleCalendarLink(`${window.location.origin}/calendars/${calendar.slug}/ics`)}
                    className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold hover:bg-surface-2"
                >
                    Subscribe in Apple Calendar
                </a>
                <a
                    href={`/calendars/${calendar.slug}/ics`}
                    className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:brightness-95"
                >
                    Download .ics
                </a>
                {isOwner && (
                    <Link
                        href={`/calendars/${calendar.slug}/events/create`}
                        className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold hover:bg-surface-2"
                    >
                        + Add event
                    </Link>
                )}
            </div>

            <div className="mb-6">
                <h2 className="mb-2 text-sm font-semibold">Get notified about new events</h2>
                <SubscribeForm calendarId={calendar.slug} />
            </div>

            <h2 className="mb-3 font-display text-lg font-bold">Events</h2>
            {events.length === 0 ? (
                <p className="text-sm text-ink-soft">No events on this calendar yet.</p>
            ) : (
                <ul className="space-y-2">
                    {events.map((event) => (
                        <li key={event.id} className="rounded-xl border border-line bg-surface px-4 py-3">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium">{event.title}</p>
                                    <p className="text-xs text-ink-soft">
                                        {event.all_day ? 'All-day' : new Date(event.start_at).toLocaleString()}
                                        {event.location ? ` · ${event.location}` : ''}
                                    </p>
                                </div>
                                {isOwner && (
                                    <div className="flex items-center gap-3 text-sm">
                                        <Link
                                            href={`/calendars/${calendar.slug}/events/${event.id}/edit`}
                                            className="font-semibold hover:underline"
                                        >
                                            Edit
                                        </Link>
                                        <DeleteButton
                                            href={`/calendars/${calendar.slug}/events/${event.id}`}
                                            className="font-semibold text-danger hover:underline"
                                        >
                                            Delete
                                        </DeleteButton>
                                    </div>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );

    if (isOwner) {
        return (
            <AppLayout>
                <Head title={calendar.name} />
                {body}
            </AppLayout>
        );
    }

    return (
        <div className="min-h-screen bg-bg px-4 py-10 font-sans text-ink">
            <Head title={calendar.name} />
            {body}
        </div>
    );
}
