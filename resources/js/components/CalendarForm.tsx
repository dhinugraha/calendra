import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import type { Calendar } from '../types/models';

const COLORS = ['#9FE436', '#4C8DFF', '#FF8A4C', '#FF5D8F', '#7B61FF', '#2E9E5B'];

export function CalendarForm({
    calendar,
    action,
    method,
}: {
    calendar?: Calendar;
    action: string;
    method: 'post' | 'put';
}) {
    const form = useForm({
        name: calendar?.name ?? '',
        description: calendar?.description ?? '',
        color: calendar?.color ?? COLORS[0],
    });

    function submit(e: FormEvent) {
        e.preventDefault();
        if (method === 'post') form.post(action);
        else form.put(action);
    }

    return (
        <form onSubmit={submit} className="max-w-xl space-y-5">
            <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-soft">Name</label>
                <input
                    className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                    value={form.data.name}
                    onChange={(e) => form.setData('name', e.target.value)}
                />
                {form.errors.name && <p className="mt-1 text-xs text-danger">{form.errors.name}</p>}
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

            <button
                type="submit"
                disabled={form.processing}
                className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink disabled:opacity-60"
            >
                {calendar ? 'Save changes' : 'Create calendar'}
            </button>
        </form>
    );
}
