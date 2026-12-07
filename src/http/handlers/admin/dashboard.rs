use laravel::inertia::{self, Page, props};

use crate::models::{Calendar, Event, Rsvp, Subscription, User};

pub async fn show() -> laravel::Result<Page> {
    let total_users = User::query().count().await?;
    let total_events = Event::query().count().await?;
    let total_calendars = Calendar::query().count().await?;
    let total_rsvps = Rsvp::query().count().await?;
    let total_subscriptions = Subscription::query().count().await?;

    Ok(inertia::render(
        "Admin/Dashboard",
        props! { total_users, total_events, total_calendars, total_rsvps, total_subscriptions },
    ))
}
