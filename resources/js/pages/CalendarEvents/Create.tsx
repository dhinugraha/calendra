import { Head, Link } from '@inertiajs/react';

import { CalendarEventForm } from '../../components/CalendarEventForm';
import { AppLayout } from '../../layouts/AppLayout';
import type { Calendar } from '../../types/models';

export default function Create({ calendar }: { calendar: Calendar }) {
    return (
        <AppLayout>
            <Head title={`Add event to ${calendar.name}`} />
            <Link
                href={`/calendars/${calendar.slug}`}
                className="mb-4 inline-block text-sm text-ink-soft hover:underline"
            >
                ← Back to {calendar.name}
            </Link>
            <h1 className="mb-6 font-display text-2xl font-bold">Add event to {calendar.name}</h1>
            <CalendarEventForm action={`/calendars/${calendar.slug}/events`} method="post" />
        </AppLayout>
    );
}
