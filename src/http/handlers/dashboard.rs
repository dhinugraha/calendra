use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{Calendar, Event, User};

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let events = Event::query()
        .filter(Event::user_id.eq(user.id))
        .with_count((Event::rsvps_yes, Event::rsvps_maybe, Event::rsvps_no))
        .order_by(Event::start_at.desc())
        .get()
        .await?;

    let calendars = Calendar::query()
        .filter(Calendar::user_id.eq(user.id))
        .with_count((Calendar::events, Calendar::subscriptions))
        .order_by(Calendar::created_at.desc())
        .get()
        .await?;

    Ok(inertia::render("Dashboard", props! { events, calendars }))
}
