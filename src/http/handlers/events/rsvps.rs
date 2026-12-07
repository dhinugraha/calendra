use laravel::model::create;
use laravel::prelude::*;

use crate::models::{Event, Rsvp, RsvpStatus};

#[laravel::input(fills = Rsvp)]
#[validate(anyone)]
pub struct RsvpInput {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(email, max_length(255))]
    pub email: Option<String>,
    pub status: RsvpStatus,
    #[validate(min_value(0), max_value(50))]
    pub guests: i64,
    #[validate(max_length(1000))]
    pub note: Option<String>,
}

pub async fn store(event: Event, Valid(input): Valid<RsvpInput>) -> laravel::Result<Redirect> {
    laravel::abort_if(!event.collect_rsvp, 404)?;

    create!(Rsvp {
        event: &event,
        submitted_at: laravel::now(),
        ..input
    })
    .await?;

    Ok(redirect!(super::show, &event).with("status", "Thanks for your RSVP!"))
}
