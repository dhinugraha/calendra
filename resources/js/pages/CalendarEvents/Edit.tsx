import { Head, Link } from '@inertiajs/react';

import { CalendarEventForm } from '../../components/CalendarEventForm';
import { AppLayout } from '../../layouts/AppLayout';
import type { Calendar, CalendarEvent } from '../../types/models';

export default function Edit({ calendar, calendar_event }: { calendar: Calendar; calendar_event: CalendarEvent }) {
    return (
        <AppLayout>
            <Head title={`Edit ${calendar_event.title}`} />
            <Link
                href={`/calendars/${calendar.slug}`}
                className="mb-4 inline-block text-sm text-ink-soft hover:underline"
            >
                ← Back to {calendar.name}
            </Link>
            <h1 className="mb-6 font-display text-2xl font-bold">Edit event</h1>
            <CalendarEventForm
                calendarEvent={calendar_event}
                action={`/calendars/${calendar.slug}/events/${calendar_event.id}`}
                method="put"
            />
        </AppLayout>
    );
}
