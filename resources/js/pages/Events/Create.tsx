import { Head } from '@inertiajs/react';

import { EventForm } from '../../components/EventForm';
import { AppLayout } from '../../layouts/AppLayout';

export default function Create() {
    return (
        <AppLayout>
            <Head title="New event" />
            <h1 className="mb-6 font-display text-2xl font-bold">New event</h1>
            <EventForm action="/events" method="post" />
        </AppLayout>
    );
}
