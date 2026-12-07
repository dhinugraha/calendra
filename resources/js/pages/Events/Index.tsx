import { Head, Link } from '@inertiajs/react';

import { DeleteButton } from '../../components/DeleteButton';
import { ShareButton } from '../../components/ShareButton';
import { AppLayout } from '../../layouts/AppLayout';
import type { Event } from '../../types/models';

export default function Index({ events }: { events: Event[] }) {
    return (
        <AppLayout>
            <Head title="My events" />

            <div className="mb-6 flex items-center justify-between">
                <h1 className="font-display text-2xl font-bold">My events</h1>
                <Link
                    href="/events/create"
                    className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-ink"
                >
                    + New event
                </Link>
            </div>

            {events.length === 0 ? (
                <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-ink-soft">
                    You haven't created any events yet.
                </p>
            ) : (
                <ul className="space-y-2">
                    {events.map((event) => (
                        <li
                            key={event.id}
                            className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3"
                        >
                            <div className="flex items-center gap-3">
                                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: event.color }} />
                                <div>
                                    <Link href={`/events/${event.slug}`} className="font-medium hover:underline">
                                        {event.title}
                                    </Link>
                                    <p className="text-xs text-ink-soft">{new Date(event.start_at).toLocaleString()}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <ShareButton url={`${window.location.origin}/events/${event.slug}`} />
                                <Link href={`/events/${event.slug}/edit`} className="font-semibold hover:underline">
                                    Edit
                                </Link>
                                <DeleteButton
                                    href={`/events/${event.slug}`}
                                    className="font-semibold text-danger hover:underline"
                                >
                                    Delete
                                </DeleteButton>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </AppLayout>
    );
}
