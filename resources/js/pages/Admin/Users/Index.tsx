import { Head, router } from '@inertiajs/react';

import { DeleteButton } from '../../../components/DeleteButton';
import { AdminLayout } from '../../../layouts/AdminLayout';

interface AdminUser {
    id: number;
    name: string;
    email: string;
    is_super_admin: boolean;
    suspended_at: string | null;
    created_at: string;
    events_count?: number;
    calendars_count?: number;
}

export default function Index({ users }: { users: AdminUser[] }) {
    return (
        <AdminLayout>
            <Head title="Users" />
            <h1 className="mb-6 font-display text-2xl font-bold">Users ({users.length})</h1>

            <div className="overflow-hidden rounded-xl border border-line bg-surface">
                <table className="w-full text-sm">
                    <thead className="bg-surface-2 text-left text-xs text-ink-soft">
                        <tr>
                            <th className="px-4 py-2.5">Name</th>
                            <th className="px-4 py-2.5">Email</th>
                            <th className="px-4 py-2.5">Events</th>
                            <th className="px-4 py-2.5">Calendars</th>
                            <th className="px-4 py-2.5">Status</th>
                            <th className="px-4 py-2.5"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((user) => (
                            <tr key={user.id} className="border-t border-line">
                                <td className="px-4 py-2.5 font-medium">
                                    {user.name}
                                    {user.is_super_admin && (
                                        <span className="ml-2 rounded bg-surface-2 px-1.5 py-0.5 text-xs text-ink-soft">
                                            admin
                                        </span>
                                    )}
                                </td>
                                <td className="px-4 py-2.5 text-ink-soft">{user.email}</td>
                                <td className="px-4 py-2.5 text-ink-soft">{user.events_count ?? 0}</td>
                                <td className="px-4 py-2.5 text-ink-soft">{user.calendars_count ?? 0}</td>
                                <td className="px-4 py-2.5">
                                    {user.suspended_at ? (
                                        <span className="text-danger">Suspended</span>
                                    ) : (
                                        <span className="text-good">Active</span>
                                    )}
                                </td>
                                <td className="px-4 py-2.5 text-right">
                                    <div className="flex justify-end gap-3">
                                        {user.suspended_at ? (
                                            <button
                                                type="button"
                                                className="font-semibold text-good hover:underline"
                                                onClick={() => router.delete(`/admin/users/${user.id}/suspend`)}
                                            >
                                                Unsuspend
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                className="font-semibold text-warn hover:underline"
                                                onClick={() => router.post(`/admin/users/${user.id}/suspend`)}
                                            >
                                                Suspend
                                            </button>
                                        )}
                                        <DeleteButton
                                            href={`/admin/users/${user.id}`}
                                            confirmText={`Delete ${user.name} and everything they own? This cannot be undone.`}
                                            className="font-semibold text-danger hover:underline"
                                        >
                                            Delete
                                        </DeleteButton>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
