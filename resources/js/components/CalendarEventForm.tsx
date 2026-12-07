import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { RecurrenceBuilder } from './RecurrenceBuilder';
import type { CalendarEvent } from '../types/models';

const COLORS = ['#9FE436', '#4C8DFF', '#FF8A4C', '#FF5D8F', '#7B61FF', '#2E9E5B'];

function toLocalInput(value: string | null): string {
    if (!value) return '';
    const date = new Date(value);
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function CalendarEventForm({
    calendarEvent,
    action,
    method,
}: {
    calendarEvent?: CalendarEvent;
    action: string;
    method: 'post' | 'put';
}) {
    const defaultTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

    const form = useForm({
        title: calendarEvent?.title ?? '',
        description: calendarEvent?.description ?? '',
        location: calendarEvent?.location ?? '',
        all_day: calendarEvent?.all_day ?? false,
        start_at: toLocalInput(calendarEvent?.start_at ?? null),
        end_at: toLocalInput(calendarEvent?.end_at ?? null),
        timezone: calendarEvent?.timezone ?? defaultTimezone,
        color: calendarEvent?.color ?? COLORS[0],
        rrule: calendarEvent?.rrule ?? null,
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
            <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-soft">Title</label>
                <input
                    className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                    value={form.data.title}
                    onChange={(e) => form.setData('title', e.target.value)}
                />
                {form.errors.title && <p className="mt-1 text-xs text-danger">{form.errors.title}</p>}
            </div>

            <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-soft">Description</label>
                <textarea
                    rows={3}
                    className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                    value={form.data.description}
                    onChange={(e) => form.setData('description', e.target.value)}
                />
            </div>

            <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-soft">Location</label>
                <input
                    className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                    value={form.data.location}
                    onChange={(e) => form.setData('location', e.target.value)}
                />
            </div>

            <label className="flex items-center gap-2 text-sm">
                <input
                    type="checkbox"
                    checked={form.data.all_day}
                    onChange={(e) => form.setData('all_day', e.target.checked)}
                />
                All-day event
            </label>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink-soft">Starts</label>
                    <input
                        type={form.data.all_day ? 'date' : 'datetime-local'}
                        className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                        value={form.data.start_at}
                        onChange={(e) => form.setData('start_at', e.target.value)}
                    />
                </div>
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink-soft">Ends</label>
                    <input
                        type={form.data.all_day ? 'date' : 'datetime-local'}
                        className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                        value={form.data.end_at}
                        onChange={(e) => form.setData('end_at', e.target.value)}
                    />
                </div>
            </div>

            <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-soft">Timezone</label>
                <input
                    className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                    value={form.data.timezone}
                    onChange={(e) => form.setData('timezone', e.target.value)}
                />
            </div>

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

            <button
                type="submit"
                disabled={form.processing}
                className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink disabled:opacity-60"
            >
                {calendarEvent ? 'Save changes' : 'Add event'}
            </button>
        </form>
    );
}
