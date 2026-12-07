import { Head, Link } from '@inertiajs/react';

import { AppLayout } from '../layouts/AppLayout';
import type { Calendar, Event } from '../types/models';

export default function Dashboard({ events, calendars }: { events: Event[]; calendars: Calendar[] }) {
    const totalViews =
        events.reduce((sum, e) => sum + e.views_count, 0) + calendars.reduce((sum, c) => sum + c.views_count, 0);
    const totalRsvps = events.reduce(
        (sum, e) => sum + (e.rsvps_yes_count ?? 0) + (e.rsvps_maybe_count ?? 0) + (e.rsvps_no_count ?? 0),
        0,
    );
    const totalSubscribers = calendars.reduce((sum, c) => sum + (c.subscriptions_count ?? 0), 0);

    return (
        <AppLayout>
            <Head title="Dashboard" />

            <h1 className="mb-1 font-display text-2xl font-bold">Dashboard</h1>
            <p className="mb-6 text-sm text-ink-soft">Engagement across every event and calendar you own.</p>

            <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Stat label="Events" value={events.length} />
                <Stat label="Calendars" value={calendars.length} />
                <Stat label="Page views" value={totalViews} />
                <Stat label="RSVPs" value={totalRsvps} />
            </div>

            <section className="mb-8">
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold">Events</h2>
                    <Link href="/events/create" className="text-sm font-semibold text-ink underline">
                        + New event
                    </Link>
                </div>

                {events.length === 0 ? (
                    <EmptyState text="No events yet." />
                ) : (
                    <div className="overflow-hidden rounded-xl border border-line bg-surface">
                        <table className="w-full text-sm">
                            <thead className="bg-surface-2 text-left text-xs text-ink-soft">
                                <tr>
                                    <th className="px-4 py-2.5">Event</th>
                                    <th className="px-4 py-2.5">Views</th>
                                    <th className="px-4 py-2.5">Yes</th>
                                    <th className="px-4 py-2.5">Maybe</th>
                                    <th className="px-4 py-2.5">No</th>
                                </tr>
                            </thead>
                            <tbody>
                                {events.map((event) => (
                                    <tr key={event.id} className="border-t border-line">
                                        <td className="px-4 py-2.5">
                                            <Link
                                                href={`/events/${event.slug}`}
                                                className="font-medium hover:underline"
                                            >
                                                {event.title}
                                            </Link>
                                        </td>
                                        <td className="px-4 py-2.5 text-ink-soft">{event.views_count}</td>
                                        <td className="px-4 py-2.5 text-good">{event.rsvps_yes_count ?? 0}</td>
                                        <td className="px-4 py-2.5 text-warn">{event.rsvps_maybe_count ?? 0}</td>
                                        <td className="px-4 py-2.5 text-danger">{event.rsvps_no_count ?? 0}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section>
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold">Calendars</h2>
                    <Link href="/calendars/create" className="text-sm font-semibold text-ink underline">
                        + New calendar
                    </Link>
                </div>

                {calendars.length === 0 ? (
                    <EmptyState text="No calendars yet." />
                ) : (
                    <div className="overflow-hidden rounded-xl border border-line bg-surface">
                        <table className="w-full text-sm">
                            <thead className="bg-surface-2 text-left text-xs text-ink-soft">
                                <tr>
                                    <th className="px-4 py-2.5">Calendar</th>
                                    <th className="px-4 py-2.5">Views</th>
                                    <th className="px-4 py-2.5">Events</th>
                                    <th className="px-4 py-2.5">Subscribers</th>
                                </tr>
                            </thead>
                            <tbody>
                                {calendars.map((calendar) => (
                                    <tr key={calendar.id} className="border-t border-line">
                                        <td className="px-4 py-2.5">
                                            <Link
                                                href={`/calendars/${calendar.slug}`}
                                                className="font-medium hover:underline"
                                            >
                                                {calendar.name}
                                            </Link>
                                        </td>
                                        <td className="px-4 py-2.5 text-ink-soft">{calendar.views_count}</td>
                                        <td className="px-4 py-2.5 text-ink-soft">{calendar.events_count ?? 0}</td>
                                        <td className="px-4 py-2.5 text-ink-soft">
                                            {calendar.subscriptions_count ?? 0}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {totalSubscribers > 0 && (
                    <p className="mt-2 text-xs text-ink-soft">
                        {totalSubscribers} total subscribers across your calendars.
                    </p>
                )}
            </section>
        </AppLayout>
    );
}

function Stat({ label, value }: { label: string; value: number }) {
    return (
        <div className="rounded-xl border border-line bg-surface p-4">
            <p className="text-xs font-medium text-ink-soft">{label}</p>
            <p className="font-display text-2xl font-bold">{value}</p>
        </div>
    );
}

function EmptyState({ text }: { text: string }) {
    return (
        <div className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-ink-soft">{text}</div>
    );
}
