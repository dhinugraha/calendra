import { useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';

import { RecurrenceBuilder } from './RecurrenceBuilder';
import type { Event } from '../types/models';

type EventFormData = {
    title: string;
    description: string;
    location: string;
    all_day: boolean;
    start_at: string;
    end_at: string;
    timezone: string;
    color: string;
    collect_rsvp: boolean;
    rrule: string | null;
};

const COLORS = ['#9FE436', '#4C8DFF', '#FF8A4C', '#FF5D8F', '#7B61FF', '#2E9E5B'];

function toLocalInput(value: string | null): string {
    if (!value) return '';
    const date = new Date(value);
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function EventForm({ event, action, method }: { event?: Event; action: string; method: 'post' | 'put' }) {
    const defaultTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

    const form = useForm<EventFormData>({
        title: event?.title ?? '',
        description: event?.description ?? '',
        location: event?.location ?? '',
        all_day: event?.all_day ?? false,
        start_at: event ? toLocalInput(event.start_at) : toLocalInput(new Date().toISOString()),
        end_at: toLocalInput(event?.end_at ?? null),
        timezone: event?.timezone ?? defaultTimezone,
        color: event?.color ?? COLORS[0],
        collect_rsvp: event?.collect_rsvp ?? true,
        rrule: event?.rrule ?? null,
    });

    function submit(e: FormEvent) {
        e.preventDefault();

        const payload = {
            ...form.data,
            start_at: new Date(form.data.start_at).toISOString(),
            end_at: form.data.end_at ? new Date(form.data.end_at).toISOString() : null,
        };

        form.transform(() => payload);

        if (method === 'post') form.post(action);
        else form.put(action);
    }

    return (
        <form onSubmit={submit} className="max-w-xl space-y-5">
            <Field label="Title" error={form.errors.title}>
                <input
                    className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                    value={form.data.title}
                    onChange={(e) => form.setData('title', e.target.value)}
                />
            </Field>

            <Field label="Description" error={form.errors.description}>
                <textarea
                    rows={3}
                    className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                    value={form.data.description}
                    onChange={(e) => form.setData('description', e.target.value)}
                />
            </Field>

            <Field label="Location" error={form.errors.location}>
                <input
                    className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                    value={form.data.location}
                    onChange={(e) => form.setData('location', e.target.value)}
                />
            </Field>

            <label className="flex items-center gap-2 text-sm">
                <input
                    type="checkbox"
                    checked={form.data.all_day}
                    onChange={(e) => form.setData('all_day', e.target.checked)}
                />
                All-day event
            </label>

            <div className="grid grid-cols-2 gap-4">
                <Field label="Starts" error={form.errors.start_at}>
                    <input
                        type={form.data.all_day ? 'date' : 'datetime-local'}
                        className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                        value={form.data.start_at}
                        onChange={(e) => form.setData('start_at', e.target.value)}
                    />
                </Field>
                <Field label="Ends" error={form.errors.end_at}>
                    <input
                        type={form.data.all_day ? 'date' : 'datetime-local'}
                        className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                        value={form.data.end_at}
                        onChange={(e) => form.setData('end_at', e.target.value)}
                    />
                </Field>
            </div>

            <Field label="Timezone" error={form.errors.timezone}>
                <input
                    className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                    value={form.data.timezone}
                    onChange={(e) => form.setData('timezone', e.target.value)}
                />
            </Field>

            <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-soft">Color</label>
                <div className="flex gap-2">
                    {COLORS.map((color) => (
                        <button
                            key={color}
                            type="button"
                            onClick={() => form.setData('color', color)}
                            className={`h-8 w-8 rounded-full ${form.data.color === color ? 'ring-2 ring-ink ring-offset-2' : ''}`}
                            style={{ backgroundColor: color }}
                        />
                    ))}
                </div>
            </div>

            <RecurrenceBuilder value={form.data.rrule} onChange={(rrule) => form.setData('rrule', rrule)} />

            <label className="flex items-center gap-2 text-sm">
                <input
                    type="checkbox"
                    checked={form.data.collect_rsvp}
                    onChange={(e) => form.setData('collect_rsvp', e.target.checked)}
                />
                Collect RSVPs on the event page
            </label>

            <button
                type="submit"
                disabled={form.processing}
                className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink disabled:opacity-60"
            >
                {event ? 'Save changes' : 'Create event'}
            </button>
        </form>
    );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-soft">{label}</label>
            {children}
            {error && <p className="mt-1 text-xs text-danger">{error}</p>}
        </div>
    );
}
