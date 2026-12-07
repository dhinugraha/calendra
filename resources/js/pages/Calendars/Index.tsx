import { Head, Link } from '@inertiajs/react';

import { DeleteButton } from '../../components/DeleteButton';
import { ShareButton } from '../../components/ShareButton';
import { AppLayout } from '../../layouts/AppLayout';
import type { Calendar } from '../../types/models';

export default function Index({ calendars }: { calendars: Calendar[] }) {
    return (
        <AppLayout>
            <Head title="My calendars" />

            <div className="mb-6 flex items-center justify-between">
                <h1 className="font-display text-2xl font-bold">My calendars</h1>
                <Link
                    href="/calendars/create"
                    className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-ink"
                >
                    + New calendar
                </Link>
            </div>

            {calendars.length === 0 ? (
                <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-ink-soft">
                    You haven't created any calendars yet.
                </p>
            ) : (
                <ul className="space-y-2">
                    {calendars.map((calendar) => (
                        <li
                            key={calendar.id}
                            className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3"
                        >
                            <div className="flex items-center gap-3">
                                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: calendar.color }} />
                                <Link href={`/calendars/${calendar.slug}`} className="font-medium hover:underline">
                                    {calendar.name}
                                </Link>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <ShareButton url={`${window.location.origin}/calendars/${calendar.slug}`} />
                                <Link
                                    href={`/calendars/${calendar.slug}/edit`}
                                    className="font-semibold hover:underline"
                                >
                                    Edit
                                </Link>
                                <DeleteButton
                                    href={`/calendars/${calendar.slug}`}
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
