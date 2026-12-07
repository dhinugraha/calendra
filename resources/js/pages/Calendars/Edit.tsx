import { Head } from '@inertiajs/react';

import { CalendarForm } from '../../components/CalendarForm';
import { AppLayout } from '../../layouts/AppLayout';
import type { Calendar } from '../../types/models';

export default function Edit({ calendar }: { calendar: Calendar }) {
    return (
        <AppLayout>
            <Head title={`Edit ${calendar.name}`} />
            <h1 className="mb-6 font-display text-2xl font-bold">Edit calendar</h1>
            <CalendarForm calendar={calendar} action={`/calendars/${calendar.slug}`} method="put" />
        </AppLayout>
    );
}
