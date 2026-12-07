import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export function SubscribeForm({ calendarId }: { calendarId: number }) {
    const form = useForm({ email: '' });

    function submit(e: FormEvent) {
        e.preventDefault();
        form.post(`/calendars/${calendarId}/subscriptions`, { onSuccess: () => form.reset() });
    }

    return (
        <form onSubmit={submit} className="flex max-w-md gap-2">
            <input
                type="email"
                required
                placeholder="you@example.com"
                className="flex-1 rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                value={form.data.email}
                onChange={(e) => form.setData('email', e.target.value)}
            />
            <button
                type="submit"
                disabled={form.processing}
                className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink disabled:opacity-60"
            >
                Subscribe
            </button>
            {form.errors.email && <p className="text-xs text-danger">{form.errors.email}</p>}
        </form>
    );
}
