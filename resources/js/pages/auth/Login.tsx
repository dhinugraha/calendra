import { Head, usePage } from '@inertiajs/react';
import { useEffect } from 'react';

export default function Login() {
    const { status } = usePage<{ status: string | null }>().props;

    useEffect(() => {
        if (!status) {
            window.location.href = '/auth/oidc/redirect';
        }
    }, [status]);

    if (!status) {
        return null;
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-bg px-4 font-sans text-ink">
            <Head title="Log in" />

            <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-8 text-center shadow-sm">
                <div className="mx-auto mb-2 flex items-center justify-center gap-2 font-display text-xl font-bold">
                    <span className="h-3 w-3 rounded-sm bg-accent" />
                    Calendra
                </div>
                <p className="mb-6 text-sm text-ink-soft">Add-to-calendar, RSVP, and subscription calendars.</p>

                {status && (
                    <p className="mb-4 rounded-lg border border-good/30 bg-good/10 px-3 py-2 text-sm text-good">
                        {status}
                    </p>
                )}

                <a
                    href="/auth/oidc/redirect"
                    className="block w-full rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-accent-ink transition hover:brightness-95"
                >
                    Continue with your organization login
                </a>

                <p className="mt-6 text-xs text-ink-soft">Signs you in with your organization's identity provider.</p>
            </div>
        </div>
    );
}
