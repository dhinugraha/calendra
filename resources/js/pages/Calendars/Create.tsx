import { Head } from '@inertiajs/react';

import { CalendarForm } from '../../components/CalendarForm';
import { AppLayout } from '../../layouts/AppLayout';

export default function Create() {
    return (
        <AppLayout>
            <Head title="New calendar" />
            <h1 className="mb-6 font-display text-2xl font-bold">New calendar</h1>
            <CalendarForm action="/calendars" method="post" />
        </AppLayout>
    );
}
