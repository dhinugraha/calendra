import { Head, Link, usePage } from '@inertiajs/react';

import { AddToCalendar } from '../../components/AddToCalendar';
import { RsvpForm } from '../../components/RsvpForm';
import type { Auth, Event } from '../../types/models';

export default function Show({ event }: { event: Event }) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const isOwner = auth.user?.id === event.user_id;

    return (
        <div className="min-h-screen bg-bg px-4 py-10 font-sans text-ink">
            <Head title={event.title} />

            <div className="mx-auto max-w-2xl">
                {isOwner && (
                    <Link href="/dashboard" className="mb-4 inline-block text-sm text-ink-soft hover:underline">
                        ← Back to dashboard
                    </Link>
                )}

                <div className="rounded-2xl border border-line bg-surface p-7">
                    <div className="mb-3 flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: event.color }} />
                        <span className="text-xs font-medium text-ink-soft">
                            {event.all_day ? 'All-day' : new Date(event.start_at).toLocaleString()}
                        </span>
                    </div>

                    <h1 className="mb-2 font-display text-2xl font-bold">{event.title}</h1>

                    {event.location && <p className="mb-1 text-sm text-ink-soft">📍 {event.location}</p>}
                    {event.description && (
                        <p className="mb-5 whitespace-pre-wrap text-sm text-ink-soft">{event.description}</p>
                    )}

                    {isOwner && (
                        <div className="mb-5 flex gap-3">
                            <Link href={`/events/${event.slug}/edit`} className="text-sm font-semibold underline">
                                Edit event
                            </Link>
                        </div>
                    )}

                    <h2 className="mb-2 text-sm font-semibold">Add to calendar</h2>
                    <AddToCalendar
                        event={{
                            title: event.title,
                            description: event.description,
                            location: event.location,
                            allDay: event.all_day,
                            startAt: event.start_at,
                            endAt: event.end_at,
                            rrule: event.rrule,
                        }}
                        icsHref={`/events/${event.slug}/ics`}
                    />
                </div>

                {event.collect_rsvp && (
                    <div className="mt-6">
                        <h2 className="mb-3 font-display text-lg font-bold">RSVP</h2>
                        <RsvpForm eventId={event.slug} />
                    </div>
                )}

                {isOwner && event.rsvps && (
                    <div className="mt-6">
                        <h2 className="mb-3 font-display text-lg font-bold">
                            Responses ({event.rsvps_yes_count ?? 0} yes · {event.rsvps_maybe_count ?? 0} maybe ·{' '}
                            {event.rsvps_no_count ?? 0} no)
                        </h2>

                        {event.rsvps.length === 0 ? (
                            <p className="text-sm text-ink-soft">No responses yet.</p>
                        ) : (
                            <ul className="space-y-2">
                                {event.rsvps.map((rsvp) => (
                                    <li
                                        key={rsvp.id}
                                        className="rounded-xl border border-line bg-surface px-4 py-3 text-sm"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="font-medium">{rsvp.name}</span>
                                            <span className="capitalize text-ink-soft">
                                                {rsvp.status}
                                                {rsvp.guests > 0 ? ` · +${rsvp.guests}` : ''}
                                            </span>
                                        </div>
                                        {rsvp.email && <p className="mt-1 text-ink-soft">{rsvp.email}</p>}
                                        {rsvp.note && <p className="mt-1 text-ink-soft">{rsvp.note}</p>}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
