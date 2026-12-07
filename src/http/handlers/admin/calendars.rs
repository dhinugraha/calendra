use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::Calendar;

pub async fn index() -> laravel::Result<Page> {
    let calendars = Calendar::query()
        .with(Calendar::user)
        .with_count((Calendar::events, Calendar::subscriptions))
        .order_by(Calendar::created_at.desc())
        .get()
        .await?;

    Ok(inertia::render("Admin/Calendars/Index", props! { calendars }))
}

pub async fn destroy(calendar: Calendar) -> laravel::Result<Redirect> {
    calendar.delete().await?;

    Ok(redirect!(index))
}
