import { Head, Link, usePage } from '@inertiajs/react';

import type { Auth } from '../types/models';

export default function Welcome() {
    const { auth } = usePage<{ auth: Auth }>().props;

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-bg px-4 text-center font-sans text-ink">
            <Head title="Calendra" />

            <div className="mb-3 flex items-center gap-2 font-display text-2xl font-bold">
                <span className="h-3 w-3 rounded-sm bg-accent" />
                Calendra
            </div>

            <p className="mb-8 max-w-md text-sm text-ink-soft">
                Add-to-calendar links, RSVP collection, and shareable subscription calendars — in one tool.
            </p>

            {auth.user ? (
                <Link
                    href="/dashboard"
                    className="rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-ink hover:brightness-95"
                >
                    Go to dashboard
                </Link>
            ) : (
                <a
                    href="/auth/oidc/redirect"
                    className="rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-ink hover:brightness-95"
                >
                    Log in
                </a>
            )}
        </div>
    );
}
