import { Head, Link, usePage } from '@inertiajs/react';

import ThemeToggle from '../components/ThemeToggle';
import type { Auth } from '../types/models';

export default function Welcome() {
    const { auth } = usePage<{ auth: Auth }>().props;

    return (
        <div className="min-h-screen bg-bg font-sans text-ink transition-colors dark:bg-ink dark:text-white">
            <Head title="Calendra" />

            <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
                <div className="flex items-center gap-2 font-display text-xl font-bold">
                    <span className="h-3 w-3 rounded-sm bg-accent" />
                    Calendra
                </div>

                <div className="flex items-center gap-3">
                    <ThemeToggle />
                    {auth.user ? (
                        <Link
                            href="/dashboard"
                            className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:brightness-95"
                        >
                            Dashboard
                        </Link>
                    ) : (
                        <a
                            href="/auth/oidc/redirect"
                            className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:brightness-95"
                        >
                            Log in
                        </a>
                    )}
                </div>
            </header>

            <main className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-12 md:grid-cols-2 md:py-24">
                <div>
                    <h1 className="font-display text-4xl font-bold leading-tight md:text-5xl">
                        Share an event.
                        <br />
                        <span className="text-accent">Skip the back-and-forth.</span>
                    </h1>

                    <p className="mt-6 max-w-md text-base text-ink-soft dark:text-white/70">
                        Add-to-calendar links, RSVP tracking, subscription calendars, and recurring
                        events — in one shareable page.
                    </p>

                    {!auth.user && (
                        <a
                            href="/auth/oidc/redirect"
                            className="mt-8 inline-block rounded-xl bg-accent px-7 py-3.5 text-base font-semibold text-accent-ink hover:brightness-95"
                        >
                            Get started
                        </a>
                    )}
                </div>

                <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
                    <span className="inline-block rounded-full bg-accent/20 px-3 py-1 text-xs font-semibold text-accent-ink dark:text-accent">
                        Product Launch Party
                    </span>
                    <h2 className="mt-4 text-lg font-semibold">Thu, Jan 1 · 10:00 AM UTC</h2>
                    <p className="mt-1 text-sm text-ink-soft dark:text-white/60">North Rosario Hillport</p>

                    <div className="mt-6 space-y-2 border-t border-line pt-6 dark:border-white/10">
                        {['Add to Google Calendar', 'Add to Outlook', 'Add to Office 365', 'Download .ics'].map((label) => (
                            <div
                                key={label}
                                className="rounded-lg border border-line bg-bg px-4 py-2.5 font-mono text-sm text-ink-soft dark:border-white/10 dark:bg-ink/60 dark:text-white/70"
                            >
                                {label}
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}
