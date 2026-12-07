import { Head, Link } from '@inertiajs/react';

import { DeleteButton } from '../../../components/DeleteButton';
import { AdminLayout } from '../../../layouts/AdminLayout';

interface AdminCalendar {
    id: number;
    slug: string;
    name: string;
    views_count: number;
    user?: { name: string; email: string };
    events_count?: number;
    subscriptions_count?: number;
}

export default function Index({ calendars }: { calendars: AdminCalendar[] }) {
    return (
        <AdminLayout>
            <Head title="Calendars" />
            <h1 className="mb-6 font-display text-2xl font-bold">Calendars ({calendars.length})</h1>

            <div className="overflow-hidden rounded-xl border border-line bg-surface">
                <table className="w-full text-sm">
                    <thead className="bg-surface-2 text-left text-xs text-ink-soft">
                        <tr>
                            <th className="px-4 py-2.5">Calendar</th>
                            <th className="px-4 py-2.5">Owner</th>
                            <th className="px-4 py-2.5">Events</th>
                            <th className="px-4 py-2.5">Subscribers</th>
                            <th className="px-4 py-2.5"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {calendars.map((calendar) => (
                            <tr key={calendar.id} className="border-t border-line">
                                <td className="px-4 py-2.5">
                                    <Link href={`/calendars/${calendar.slug}`} className="font-medium hover:underline">
                                        {calendar.name}
                                    </Link>
                                </td>
                                <td className="px-4 py-2.5 text-ink-soft">{calendar.user?.email ?? '—'}</td>
                                <td className="px-4 py-2.5 text-ink-soft">{calendar.events_count ?? 0}</td>
                                <td className="px-4 py-2.5 text-ink-soft">{calendar.subscriptions_count ?? 0}</td>
                                <td className="px-4 py-2.5 text-right">
                                    <DeleteButton
                                        href={`/admin/calendars/${calendar.slug}`}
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
