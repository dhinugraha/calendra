export interface ParsedIcsEvent {
    uid: string | null;
    title: string;
    description: string | null;
    location: string | null;
    allDay: boolean;
    startAt: string;
    endAt: string | null;
    rrule: string | null;
}

/** Joins ICS continuation lines (RFC 5545: a line starting with a space/tab continues the one before it). */
function unfold(text: string): string[] {
    const raw = text.replace(/\r\n/g, '\n').split('\n');
    const lines: string[] = [];

    for (const line of raw) {
        if ((line.startsWith(' ') || line.startsWith('\t')) && lines.length > 0) {
            lines[lines.length - 1] += line.slice(1);
        } else if (line.length > 0) {
            lines.push(line);
        }
    }

    return lines;
}

function unescapeText(value: string): string {
    return value.replace(/\\n/gi, '\n').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\\\/g, '\\');
}

function splitProperty(line: string): { name: string; params: Record<string, string>; value: string } {
    const colonIndex = line.indexOf(':');
    const head = colonIndex === -1 ? line : line.slice(0, colonIndex);
    const value = colonIndex === -1 ? '' : line.slice(colonIndex + 1);
    const [name, ...paramParts] = head.split(';');
    const params: Record<string, string> = {};

    for (const part of paramParts) {
        const [key, val] = part.split('=');
        if (key) params[key.toUpperCase()] = val ?? '';
    }

    return { name: name.toUpperCase(), params, value };
}

/** `20261214T114503Z` / `20261214T114503` / `20261214` → an ISO-ish string `new Date()` understands. */
function parseDate(value: string, isDateOnly: boolean): string {
    const match = value.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/);
    if (!match) return value;

    const [, y, mo, d, h, mi, s, z] = match;
    if (isDateOnly || !h) return `${y}-${mo}-${d}`;

    return `${y}-${mo}-${d}T${h}:${mi}:${s}${z ? 'Z' : ''}`;
}

/** Parses the `VEVENT`s out of a raw `.ics` file's text. Unknown properties are ignored. */
export function parseIcs(text: string): ParsedIcsEvent[] {
    const events: ParsedIcsEvent[] = [];
    let current: ParsedIcsEvent | null = null;

    for (const line of unfold(text)) {
        if (line === 'BEGIN:VEVENT') {
            current = {
                uid: null,
                title: '',
                description: null,
                location: null,
                allDay: false,
                startAt: '',
                endAt: null,
                rrule: null,
            };
            continue;
        }

        if (line === 'END:VEVENT') {
            if (current && current.startAt) events.push(current);
            current = null;
            continue;
        }

        if (!current) continue;

        const { name, params, value } = splitProperty(line);

        switch (name) {
            case 'UID':
                current.uid = value;
                break;
            case 'SUMMARY':
                current.title = unescapeText(value);
                break;
            case 'DESCRIPTION':
                current.description = unescapeText(value);
                break;
            case 'LOCATION':
                current.location = unescapeText(value);
                break;
            case 'DTSTART':
                current.allDay = params.VALUE === 'DATE';
                current.startAt = parseDate(value, current.allDay);
                break;
            case 'DTEND':
                current.endAt = parseDate(value, params.VALUE === 'DATE');
                break;
            case 'RRULE':
                current.rrule = value;
                break;
        }
    }

    return events;
}
