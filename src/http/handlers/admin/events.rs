use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::Event;

pub async fn index() -> laravel::Result<Page> {
    let events = Event::query()
        .with(Event::user)
        .order_by(Event::created_at.desc())
        .get()
        .await?;

    Ok(inertia::render("Admin/Events/Index", props! { events }))
}

pub async fn destroy(event: Event) -> laravel::Result<Redirect> {
    event.delete().await?;

    Ok(redirect!(index))
}
