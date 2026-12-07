import { Head } from '@inertiajs/react';

import { EventForm } from '../../components/EventForm';
import { AppLayout } from '../../layouts/AppLayout';
import type { Event } from '../../types/models';

export default function Edit({ event }: { event: Event }) {
    return (
        <AppLayout>
            <Head title={`Edit ${event.title}`} />
            <h1 className="mb-6 font-display text-2xl font-bold">Edit event</h1>
            <EventForm event={event} action={`/events/${event.slug}`} method="put" />
        </AppLayout>
    );
}
