export interface User {
    id: number;
    name: string;
    email: string;
}

export interface Auth {
    user: User | null;
}

export interface CaptchaConfig {
    driver: 'off' | 'turnstile' | 'recaptcha';
    site_key: string | null;
}

export type RsvpStatus = 'yes' | 'maybe' | 'no';

export interface Rsvp {
    id: number;
    event_id: number;
    name: string;
    email: string | null;
    status: RsvpStatus;
    guests: number;
    note: string | null;
    submitted_at: string;
}

export interface CalendarEvent {
    id: number;
    calendar_id: number;
    title: string;
    description: string | null;
    location: string | null;
    all_day: boolean;
    start_at: string;
    end_at: string | null;
    timezone: string;
    color: string;
    rrule: string | null;
    created_at: string;
    updated_at: string;
}

export interface Event {
    id: number;
    slug: string;
    user_id: number;
    title: string;
    description: string | null;
    location: string | null;
    all_day: boolean;
    start_at: string;
    end_at: string | null;
    timezone: string;
    color: string;
    collect_rsvp: boolean;
    rrule: string | null;
    views_count: number;
    created_at: string;
    updated_at: string;
    rsvps_yes_count?: number;
    rsvps_maybe_count?: number;
    rsvps_no_count?: number;
    rsvps?: Rsvp[];
}

export interface Calendar {
    id: number;
    slug: string;
    user_id: number;
    name: string;
    description: string | null;
    color: string;
    views_count: number;
    created_at: string;
    updated_at: string;
    events_count?: number;
    subscriptions_count?: number;
    events?: CalendarEvent[];
}
