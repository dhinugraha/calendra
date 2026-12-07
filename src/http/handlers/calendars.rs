pub mod events;
pub mod ics;
pub mod subscriptions;

use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{Calendar, CalendarPolicy, User};

#[laravel::input(fills = Calendar)]
#[validate(authenticated)]
pub struct CalendarInput {
    #[validate(required, max_length(255))]
    pub name: String,
    pub description: Option<String>,
    #[validate(required)]
    pub color: String,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let calendars = Calendar::query()
        .filter(Calendar::user_id.eq(user.id))
        .order_by(Calendar::created_at.desc())
        .get()
        .await?;

    Ok(inertia::render("Calendars/Index", props! { calendars }))
}

pub async fn create() -> Page {
    inertia::render("Calendars/Create", props! {})
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<CalendarInput>,
) -> laravel::Result<Redirect> {
    let calendar = create!(Calendar { user: &user, ..input }).await?;

    Ok(redirect!(show, &calendar))
}

pub async fn show(mut calendar: Calendar) -> laravel::Result<Page> {
    calendar.increment(Calendar::views_count, 1).await?;

    let calendar = Calendar::query()
        .with(Calendar::events)
        .find_or_fail(calendar.id)
        .await?;

    Ok(inertia::render("Calendars/Show", props! { calendar }))
}

pub async fn edit(
    Authenticated(user): Authenticated<User>,
    calendar: Calendar,
) -> laravel::Result<Page> {
    user.authorize(CalendarPolicy::update, &calendar).await?;

    Ok(inertia::render("Calendars/Edit", props! { calendar }))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    mut calendar: Calendar,
    Valid(input): Valid<CalendarInput>,
) -> laravel::Result<Redirect> {
    user.authorize(CalendarPolicy::update, &calendar).await?;

    update!(calendar { ..input }).await?;

    Ok(redirect!(show, &calendar))
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    calendar: Calendar,
) -> laravel::Result<Redirect> {
    user.authorize(CalendarPolicy::delete, &calendar).await?;

    calendar.delete().await?;

    Ok(redirect!(super::dashboard::show))
}
