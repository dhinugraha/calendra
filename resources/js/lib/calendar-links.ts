export interface RecurrenceRule {
    freq: 'none' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
    interval: number;
    byweekday: string[];
    bymonthday: number | null;
    end: 'never' | 'count' | 'until';
    count: number | null;
    until: string | null;
}

export const WEEKDAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
export const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function buildRRuleString(rule: RecurrenceRule): string {
    if (!rule || rule.freq === 'none') return '';

    const parts = [`FREQ=${rule.freq}`];

    if (rule.interval > 1) parts.push(`INTERVAL=${rule.interval}`);
    if (rule.freq === 'WEEKLY' && rule.byweekday.length) parts.push(`BYDAY=${rule.byweekday.join(',')}`);
    if (rule.freq === 'MONTHLY' && rule.bymonthday) parts.push(`BYMONTHDAY=${rule.bymonthday}`);
    if (rule.end === 'count' && rule.count) parts.push(`COUNT=${rule.count}`);

    if (rule.end === 'until' && rule.until) {
        const [y, m, d] = rule.until.split('-').map(Number);
        parts.push(`UNTIL=${icsDateOnly(y, m, d)}T235959Z`);
    }

    return parts.join(';');
}

export function rruleHuman(rule: RecurrenceRule): string {
    if (!rule || rule.freq === 'none') return 'Does not repeat';

    const n = rule.interval > 1 ? rule.interval : 1;
    const unitMap: Record<string, string> = { DAILY: 'day', WEEKLY: 'week', MONTHLY: 'month', YEARLY: 'year' };
    let text = `Every ${n > 1 ? `${n} ` : ''}${unitMap[rule.freq]}${n > 1 ? 's' : ''}`;

    if (rule.freq === 'WEEKLY' && rule.byweekday.length) {
        text += ` on ${rule.byweekday.map((day) => WEEKDAY_LABELS[WEEKDAYS.indexOf(day)]).join(', ')}`;
    }

    if (rule.freq === 'MONTHLY' && rule.bymonthday) text += ` on day ${rule.bymonthday}`;
    if (rule.end === 'count' && rule.count) text += `, ${rule.count} times`;
    if (rule.end === 'until' && rule.until) text += `, until ${rule.until}`;

    return text;
}

function pad2(value: number): string {
    return String(value).padStart(2, '0');
}

function icsDateOnly(year: number, month: number, day: number): string {
    return `${year}${pad2(month)}${pad2(day)}`;
}

function icsUtc(date: Date): string {
    return (
        icsDateOnly(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()) +
        'T' +
        pad2(date.getUTCHours()) +
        pad2(date.getUTCMinutes()) +
        pad2(date.getUTCSeconds()) +
        'Z'
    );
}

interface LinkEvent {
    title: string;
    description: string | null;
    location: string | null;
    allDay: boolean;
    startAt: string;
    endAt: string | null;
    rrule: string | null;
}

export function googleCalendarLink(event: LinkEvent): string {
    const start = new Date(event.startAt);
    const end = event.endAt ? new Date(event.endAt) : new Date(start.getTime() + 60 * 60 * 1000);
    const base = 'https://calendar.google.com/calendar/render?action=TEMPLATE';

    let dates: string;

    if (event.allDay) {
        const endPlus = new Date(end.getTime() + 24 * 60 * 60 * 1000);
        dates = `${icsDateOnly(start.getUTCFullYear(), start.getUTCMonth() + 1, start.getUTCDate())}/${icsDateOnly(endPlus.getUTCFullYear(), endPlus.getUTCMonth() + 1, endPlus.getUTCDate())}`;
    } else {
        dates = `${icsUtc(start)}/${icsUtc(end)}`;
    }

    const params = new URLSearchParams({
        text: event.title || '',
        dates,
        details: event.description || '',
        location: event.location || '',
    });

    let url = `${base}&${params.toString()}`;
    if (event.rrule) url += `&recur=${encodeURIComponent(`RRULE:${event.rrule}`)}`;

    return url;
}

export function outlookLink(event: LinkEvent, variant: 'live' | 'office365' = 'live'): string {
    const host = variant === 'office365' ? 'https://outlook.office.com' : 'https://outlook.live.com';
    const start = new Date(event.startAt);
    const end = event.endAt ? new Date(event.endAt) : new Date(start.getTime() + 60 * 60 * 1000);

    const params = new URLSearchParams({
        path: '/calendar/action/compose',
        rru: 'addevent',
        subject: event.title || '',
        startdt: start.toISOString(),
        enddt: end.toISOString(),
        body: event.description || '',
        location: event.location || '',
        allday: event.allDay ? 'true' : 'false',
    });

    return `${host}/calendar/0/deeplink/compose?${params.toString()}`;
}

/**
 * Apple Calendar (macOS/iOS) has no URL-template API like Google/Outlook/Yahoo — it opens
 * whatever `.ics` file a link points to. Swapping `https://` for `webcal://` makes Calendar.app
 * open directly instead of triggering a browser file download, which is the usual trick (also
 * used by Eventbrite, Meetup, etc.) for an "Add to Apple Calendar" button.
 */
export function appleCalendarLink(icsUrl: string): string {
    return icsUrl.replace(/^https?:\/\//, 'webcal://');
}

export function yahooCalendarLink(event: LinkEvent): string {
    const start = new Date(event.startAt);
    const end = event.endAt ? new Date(event.endAt) : new Date(start.getTime() + 60 * 60 * 1000);

    const params = new URLSearchParams({
        v: '60',
        view: 'd',
        type: '20',
        title: event.title || '',
        st: icsUtc(start),
        desc: event.description || '',
        in_loc: event.location || '',
    });

    if (!event.allDay) {
        const minutes = Math.max(30, Math.round((end.getTime() - start.getTime()) / 60000));
        params.set('dur', pad2(Math.floor(minutes / 60)) + pad2(minutes % 60));
    }

    return `https://calendar.yahoo.com/?${params.toString()}`;
}
