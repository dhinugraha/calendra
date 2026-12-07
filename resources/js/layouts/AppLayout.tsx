import { Form, Link, usePage } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';

import type { Auth } from '../types/models';
import ThemeToggle from '../components/ThemeToggle';

export function AppLayout({ children }: PropsWithChildren) {
    const { auth, status } = usePage<{ auth: Auth; status: string | null }>().props;

    return (
        <div className="flex min-h-screen bg-bg font-sans text-ink">
            <aside className="sticky top-0 flex h-screen w-60 flex-none flex-col gap-6 border-r border-line bg-surface p-5">
                <Link href="/dashboard" className="flex items-center gap-2 px-1 font-display text-lg font-bold">
                    <span className="h-2.5 w-2.5 rounded-sm bg-accent" />
                    Calendra
                </Link>

                <nav className="flex flex-col gap-1">
                    <NavLink href="/dashboard">Dashboard</NavLink>
                    <NavLink href="/events">My Events</NavLink>
                    <NavLink href="/calendars">My Calendars</NavLink>
                </nav>

                <div className="mt-auto space-y-3 px-1 text-sm text-ink-soft">
                    <ThemeToggle className="h-9 w-9" />
                    {auth.user && (
                        <>
                            <p className="truncate">{auth.user.email}</p>
                            <Form action="/logout" method="post">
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
                        </>
                    )}
                </div>
            </aside>

            <main className="min-w-0 flex-1 px-9 py-7">
                {status && (
                    <div className="mb-5 rounded-xl border border-good/30 bg-good/10 px-4 py-2.5 text-sm text-good">
                        {status}
                    </div>
                )}
                {children}
            </main>
        </div>
    );
}

function NavLink({ href, children }: PropsWithChildren<{ href: string }>) {
    const current = typeof window !== 'undefined' && window.location.pathname.startsWith(href);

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
