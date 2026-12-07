import { Head, Link } from '@inertiajs/react';

import { DeleteButton } from '../../../components/DeleteButton';
import { AdminLayout } from '../../../layouts/AdminLayout';

interface AdminEvent {
    id: number;
    slug: string;
    title: string;
    views_count: number;
    start_at: string;
    user?: { name: string; email: string };
}

export default function Index({ events }: { events: AdminEvent[] }) {
    return (
        <AdminLayout>
            <Head title="Events" />
            <h1 className="mb-6 font-display text-2xl font-bold">Events ({events.length})</h1>

            <div className="overflow-hidden rounded-xl border border-line bg-surface">
                <table className="w-full text-sm">
                    <thead className="bg-surface-2 text-left text-xs text-ink-soft">
                        <tr>
                            <th className="px-4 py-2.5">Event</th>
                            <th className="px-4 py-2.5">Owner</th>
                            <th className="px-4 py-2.5">Views</th>
                            <th className="px-4 py-2.5"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {events.map((event) => (
                            <tr key={event.id} className="border-t border-line">
                                <td className="px-4 py-2.5">
                                    <Link href={`/events/${event.slug}`} className="font-medium hover:underline">
                                        {event.title}
                                    </Link>
                                </td>
                                <td className="px-4 py-2.5 text-ink-soft">{event.user?.email ?? '—'}</td>
                                <td className="px-4 py-2.5 text-ink-soft">{event.views_count}</td>
                                <td className="px-4 py-2.5 text-right">
                                    <DeleteButton
                                        href={`/admin/events/${event.slug}`}
                                        className="font-semibold text-danger hover:underline"
                                    >
                                        Delete
                                    </DeleteButton>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
