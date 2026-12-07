import { Form, Link } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';

import ThemeToggle from '../components/ThemeToggle';

export function AdminLayout({ children }: PropsWithChildren) {
    return (
        <div className="flex min-h-screen bg-bg font-sans text-ink">
            <aside className="sticky top-0 flex h-screen w-60 flex-none flex-col gap-6 border-r border-line bg-surface p-5">
                <div className="flex items-center gap-2 px-1 font-display text-lg font-bold">
                    <span className="h-2.5 w-2.5 rounded-sm bg-danger" />
                    Calendra Admin
                </div>

                <nav className="flex flex-col gap-1">
                    <NavLink href="/admin">Overview</NavLink>
                    <NavLink href="/admin/users">Users</NavLink>
                    <NavLink href="/admin/events">Events</NavLink>
                    <NavLink href="/admin/calendars">Calendars</NavLink>
                </nav>

                <div className="mt-auto space-y-3 px-1 text-sm">
                    <ThemeToggle className="h-9 w-9" />
                    <Form action="/admin/logout" method="post">
                        {({ processing }) => (
                            <button
                                type="submit"
                                disabled={processing}
                                className="font-semibold text-ink hover:underline"
                            >
                                Log out
                            </button>
                        )}
                    </Form>
                </div>
            </aside>

            <main className="min-w-0 flex-1 px-9 py-7">{children}</main>
        </div>
    );
}

function NavLink({ href, children }: PropsWithChildren<{ href: string }>) {
    const current = typeof window !== 'undefined' && window.location.pathname === href;

    return (
        <Link
            href={href}
            className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                current ? 'bg-surface-2 text-ink' : 'text-ink-soft hover:bg-surface-2'
            }`}
        >
            {children}
        </Link>
    );
}
