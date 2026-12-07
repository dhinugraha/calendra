import { Head } from '@inertiajs/react';

import { AdminLayout } from '../../layouts/AdminLayout';

export default function Dashboard({
    total_users,
    total_events,
    total_calendars,
    total_rsvps,
    total_subscriptions,
}: {
    total_users: number;
    total_events: number;
    total_calendars: number;
    total_rsvps: number;
    total_subscriptions: number;
}) {
    return (
        <AdminLayout>
            <Head title="Admin overview" />
            <h1 className="mb-6 font-display text-2xl font-bold">Platform overview</h1>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                <Stat label="Users" value={total_users} />
                <Stat label="Events" value={total_events} />
                <Stat label="Calendars" value={total_calendars} />
                <Stat label="RSVPs" value={total_rsvps} />
                <Stat label="Subscriptions" value={total_subscriptions} />
            </div>
        </AdminLayout>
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
