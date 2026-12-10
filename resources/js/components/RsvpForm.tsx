import { useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { Captcha } from './Captcha';
import type { CaptchaConfig } from '../types/models';

export function RsvpForm({ eventId }: { eventId: string }) {
    const { captcha } = usePage<{ captcha: CaptchaConfig }>().props;

    const form = useForm({
        name: '',
        email: '',
        status: 'yes' as 'yes' | 'maybe' | 'no',
        guests: 1,
        note: '',
        captcha_token: null as string | null,
    });

    function submit(e: FormEvent) {
        e.preventDefault();
        form.post(`/events/${eventId}/rsvps`, {
            onSuccess: () => {
                form.reset();
                alert('RSVP sent — thanks for responding!');
            },
        });
    }

    return (
        <form onSubmit={submit} className="max-w-md space-y-4 rounded-xl border border-line bg-surface p-5">
            <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-soft">Name</label>
                <input
                    required
                    className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm"
                    value={form.data.name}
                    onChange={(e) => form.setData('name', e.target.value)}
                />
                {form.errors.name && <p className="mt-1 text-xs text-danger">{form.errors.name}</p>}
            </div>

            <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-soft">Email (optional)</label>
                <input
                    type="email"
                    className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm"
                    value={form.data.email}
                    onChange={(e) => form.setData('email', e.target.value)}
                />
                {form.errors.email && <p className="mt-1 text-xs text-danger">{form.errors.email}</p>}
            </div>

            <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-soft">Will you attend?</label>
                <div className="flex gap-2">
                    {(['yes', 'maybe', 'no'] as const).map((status) => (
                        <button
                            key={status}
                            type="button"
                            onClick={() => form.setData('status', status)}
                            className={`rounded-lg px-3 py-1.5 text-sm font-medium capitalize ${
                                form.data.status === status ? 'bg-accent text-accent-ink' : 'bg-surface-2 text-ink-soft'
                            }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-soft">Guests</label>
                <input
                    type="number"
                    min={0}
                    max={50}
                    className="w-24 rounded-lg border border-line bg-bg px-3 py-2 text-sm"
                    value={form.data.guests}
                    onChange={(e) => form.setData('guests', Number(e.target.value))}
                />
            </div>

            <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-soft">Note (optional)</label>
                <textarea
                    rows={2}
                    className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm"
                    value={form.data.note}
                    onChange={(e) => form.setData('note', e.target.value)}
                />
            </div>

            {captcha.driver !== 'off' && (
                <div>
                    <Captcha config={captcha} onToken={(token) => form.setData('captcha_token', token)} />
                    {form.errors.captcha_token && (
                        <p className="mt-1 text-xs text-danger">{form.errors.captcha_token}</p>
                    )}
                </div>
            )}

            <button
                type="submit"
                disabled={form.processing || (captcha.driver !== 'off' && !form.data.captcha_token)}
                className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink disabled:opacity-60"
            >
                Send RSVP
            </button>
        </form>
    );
}
