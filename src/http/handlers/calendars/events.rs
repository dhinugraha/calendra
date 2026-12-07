use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::Timestamp;

use crate::models::{Calendar, CalendarEvent, CalendarEventPolicy, CalendarPolicy, User};

#[laravel::input(fills = CalendarEvent)]
#[validate(authenticated)]
pub struct CalendarEventInput {
    #[validate(required, max_length(255))]
    pub title: String,
    pub description: Option<String>,
    pub location: Option<String>,
    pub all_day: bool,
    #[validate(required)]
    pub start_at: Timestamp,
    pub end_at: Option<Timestamp>,
    #[validate(required)]
    pub timezone: String,
    #[validate(required)]
    pub color: String,
    pub rrule: Option<String>,
}

pub async fn create(
    Authenticated(user): Authenticated<User>,
    calendar: Calendar,
) -> laravel::Result<Page> {
    user.authorize(CalendarPolicy::update, &calendar).await?;

    Ok(inertia::render("CalendarEvents/Create", props! { calendar }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    calendar: Calendar,
    Valid(input): Valid<CalendarEventInput>,
) -> laravel::Result<Redirect> {
    user.authorize(CalendarPolicy::update, &calendar).await?;

    create!(CalendarEvent { calendar: &calendar, ..input }).await?;

    Ok(redirect!(super::show, &calendar))
}

pub async fn edit(
    Authenticated(user): Authenticated<User>,
    calendar: Calendar,
    calendar_event: CalendarEvent,
) -> laravel::Result<Page> {
    user.authorize(CalendarEventPolicy::update, &calendar_event).await?;

    Ok(inertia::render(
        "CalendarEvents/Edit",
        props! { calendar, calendar_event },
    ))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    calendar: Calendar,
    mut calendar_event: CalendarEvent,
    Valid(input): Valid<CalendarEventInput>,
) -> laravel::Result<Redirect> {
    user.authorize(CalendarEventPolicy::update, &calendar_event).await?;

    update!(calendar_event { ..input }).await?;

    Ok(redirect!(super::show, &calendar))
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    calendar: Calendar,
    calendar_event: CalendarEvent,
) -> laravel::Result<Redirect> {
    user.authorize(CalendarEventPolicy::delete, &calendar_event).await?;

    calendar_event.delete().await?;

    Ok(redirect!(super::show, &calendar))
}
