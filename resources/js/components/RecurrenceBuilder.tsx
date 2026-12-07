import { useMemo, useState } from 'react';

import { buildRRuleString, rruleHuman, WEEKDAY_LABELS, WEEKDAYS, type RecurrenceRule } from '../lib/calendar-links';

const DEFAULT_RULE: RecurrenceRule = {
    freq: 'none',
    interval: 1,
    byweekday: [],
    bymonthday: null,
    end: 'never',
    count: null,
    until: null,
};

export function parseRRule(value: string | null): RecurrenceRule {
    if (!value) return { ...DEFAULT_RULE };

    const rule: RecurrenceRule = { ...DEFAULT_RULE };
    const parts = Object.fromEntries(value.split(';').map((part) => part.split('=') as [string, string]));

    if (parts.FREQ) rule.freq = parts.FREQ as RecurrenceRule['freq'];
    if (parts.INTERVAL) rule.interval = Number(parts.INTERVAL);
    if (parts.BYDAY) rule.byweekday = parts.BYDAY.split(',');
    if (parts.BYMONTHDAY) rule.bymonthday = Number(parts.BYMONTHDAY);

    if (parts.COUNT) {
        rule.end = 'count';
        rule.count = Number(parts.COUNT);
    } else if (parts.UNTIL) {
        rule.end = 'until';
        rule.until = parts.UNTIL.slice(0, 8).replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3');
    }

    return rule;
}

export function RecurrenceBuilder({
    value,
    onChange,
}: {
    value: string | null;
    onChange: (rrule: string | null) => void;
}) {
    const [rule, setRule] = useState<RecurrenceRule>(() => parseRRule(value));

    const summary = useMemo(() => rruleHuman(rule), [rule]);

    function update(next: Partial<RecurrenceRule>) {
        const merged = { ...rule, ...next };
        setRule(merged);
        onChange(merged.freq === 'none' ? null : buildRRuleString(merged));
    }

    function toggleWeekday(day: string) {
        const byweekday = rule.byweekday.includes(day)
            ? rule.byweekday.filter((d) => d !== day)
            : [...rule.byweekday, day];

        update({ byweekday });
    }

    return (
        <div className="space-y-3 rounded-xl border border-line bg-surface-2 p-4">
            <div className="flex items-center gap-3">
                <label className="text-sm font-medium text-ink-soft">Repeat</label>
                <select
                    className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm"
                    value={rule.freq}
                    onChange={(event) => update({ freq: event.target.value as RecurrenceRule['freq'] })}
                >
                    <option value="none">Does not repeat</option>
                    <option value="DAILY">Daily</option>
                    <option value="WEEKLY">Weekly</option>
                    <option value="MONTHLY">Monthly</option>
                    <option value="YEARLY">Yearly</option>
                </select>
            </div>

            {rule.freq !== 'none' && (
                <>
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-ink-soft">Every</span>
                        <input
                            type="number"
                            min={1}
                            className="w-16 rounded-lg border border-line bg-surface px-2 py-1 text-sm"
                            value={rule.interval}
                            onChange={(event) => update({ interval: Math.max(1, Number(event.target.value)) })}
                        />
                        <span className="text-sm text-ink-soft">
                            {{ DAILY: 'day(s)', WEEKLY: 'week(s)', MONTHLY: 'month(s)', YEARLY: 'year(s)' }[rule.freq]}
                        </span>
                    </div>

                    {rule.freq === 'WEEKLY' && (
                        <div className="flex gap-1">
                            {WEEKDAYS.map((day, index) => (
                                <button
                                    key={day}
                                    type="button"
                                    onClick={() => toggleWeekday(day)}
                                    className={`h-8 w-10 rounded-lg text-xs font-semibold ${
                                        rule.byweekday.includes(day)
                                            ? 'bg-accent text-accent-ink'
                                            : 'bg-surface text-ink-soft'
                                    }`}
                                >
                                    {WEEKDAY_LABELS[index]}
                                </button>
                            ))}
                        </div>
                    )}

                    {rule.freq === 'MONTHLY' && (
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-ink-soft">On day</span>
                            <input
                                type="number"
                                min={1}
                                max={31}
                                className="w-16 rounded-lg border border-line bg-surface px-2 py-1 text-sm"
                                value={rule.bymonthday ?? ''}
                                onChange={(event) => update({ bymonthday: Number(event.target.value) || null })}
                            />
                        </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm text-ink-soft">Ends</span>
                        <label className="flex items-center gap-1.5 text-sm">
                            <input
                                type="radio"
                                checked={rule.end === 'never'}
                                onChange={() => update({ end: 'never' })}
                            />
                            Never
                        </label>
                        <label className="flex items-center gap-1.5 text-sm">
                            <input
                                type="radio"
                                checked={rule.end === 'count'}
                                onChange={() => update({ end: 'count', count: rule.count ?? 10 })}
                            />
                            After
                            <input
                                type="number"
                                min={1}
                                disabled={rule.end !== 'count'}
                                className="w-16 rounded-lg border border-line bg-surface px-2 py-1 text-sm disabled:opacity-50"
                                value={rule.count ?? ''}
                                onChange={(event) => update({ count: Number(event.target.value) || null })}
                            />
                            occurrences
                        </label>
                        <label className="flex items-center gap-1.5 text-sm">
                            <input
                                type="radio"
                                checked={rule.end === 'until'}
                                onChange={() => update({ end: 'until' })}
                            />
                            On date
                            <input
                                type="date"
                                disabled={rule.end !== 'until'}
                                className="rounded-lg border border-line bg-surface px-2 py-1 text-sm disabled:opacity-50"
                                value={rule.until ?? ''}
                                onChange={(event) => update({ until: event.target.value || null })}
                            />
                        </label>
                    </div>

                    <p className="text-xs text-ink-soft">{summary}</p>
                    <p className="text-xs text-ink-soft/70">
                        Note: Outlook and Yahoo web links only show the first occurrence. Google Calendar and the
                        downloaded .ics file carry the full recurrence rule.
                    </p>
                </>
            )}
        </div>
    );
}
