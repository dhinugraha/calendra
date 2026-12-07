import { appleCalendarLink, googleCalendarLink, outlookLink, yahooCalendarLink } from '../lib/calendar-links';

interface LinkEvent {
    title: string;
    description: string | null;
    location: string | null;
    allDay: boolean;
    startAt: string;
    endAt: string | null;
    rrule: string | null;
}

export function AddToCalendar({ event, icsHref }: { event: LinkEvent; icsHref: string }) {
    return (
        <div className="flex flex-wrap gap-2">
            <a
                href={googleCalendarLink(event)}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium hover:bg-surface-2"
            >
                Google Calendar
            </a>
            <a
                href={outlookLink(event, 'live')}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium hover:bg-surface-2"
            >
                Outlook.com
            </a>
            <a
                href={outlookLink(event, 'office365')}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium hover:bg-surface-2"
            >
                Office 365
            </a>
            <a
                href={yahooCalendarLink(event)}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium hover:bg-surface-2"
            >
                Yahoo Calendar
            </a>
            <a
                href={appleCalendarLink(`${window.location.origin}${icsHref}`)}
                className="rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium hover:bg-surface-2"
            >
                Apple Calendar
            </a>
            <a
                href={icsHref}
                className="rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-accent-ink hover:brightness-95"
            >
                Download .ics
            </a>
        </div>
    );
}
