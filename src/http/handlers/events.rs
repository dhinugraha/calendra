pub mod ics;
pub mod rsvps;

use laravel::auth::Auth;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::Timestamp;

use crate::models::{Event, EventPolicy, User};

#[laravel::input(fills = Event)]
#[validate(authenticated)]
pub struct EventInput {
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
    pub collect_rsvp: bool,
    pub rrule: Option<String>,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let events = Event::query()
        .filter(Event::user_id.eq(user.id))
        .order_by(Event::start_at.desc())
        .get()
        .await?;

    Ok(inertia::render("Events/Index", props! { events }))
}

pub async fn create() -> Page {
    inertia::render("Events/Create", props! {})
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<EventInput>,
) -> laravel::Result<Redirect> {
    let event = create!(Event { user: &user, ..input }).await?;

    Ok(redirect!(show, &event))
}

pub async fn show(mut event: Event, auth: Auth<User>) -> laravel::Result<Page> {
    event.increment(Event::views_count, 1).await?;

    let is_owner = auth.user().await?.is_some_and(|user| user.id == event.user_id);

    let mut query = Event::query().with_count((Event::rsvps_yes, Event::rsvps_maybe, Event::rsvps_no));

    if is_owner {
        query = query.with(Event::rsvps);
    }

    let event = query.find_or_fail(event.id).await?;

    Ok(inertia::render("Events/Show", props! { event }))
}

pub async fn edit(
    Authenticated(user): Authenticated<User>,
    event: Event,
) -> laravel::Result<Page> {
    user.authorize(EventPolicy::update, &event).await?;

    Ok(inertia::render("Events/Edit", props! { event }))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    mut event: Event,
    Valid(input): Valid<EventInput>,
) -> laravel::Result<Redirect> {
    user.authorize(EventPolicy::update, &event).await?;

    update!(event { ..input }).await?;

    Ok(redirect!(show, &event))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, event: Event) -> laravel::Result<Redirect> {
    user.authorize(EventPolicy::delete, &event).await?;

    event.delete().await?;

    Ok(redirect!(super::dashboard::show))
}
