use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::Event;

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum RsvpStatus {
    Yes,
    Maybe,
    No,
}

#[model]
pub struct Rsvp {
    pub id: i64,
    pub event_id: i64,
    pub name: String,
    pub email: Option<String>,
    pub status: RsvpStatus,
    #[default]
    pub guests: i64,
    pub note: Option<String>,
    pub submitted_at: Timestamp,

    #[belongs_to]
    pub event: BelongsTo<Event>,
}

#[factory(Rsvp)]
pub struct RsvpFactory;

impl RsvpFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Rsvp> {
        create!(Rsvp {
            event: Event::factory(),
            name: fake.name(),
            email: fake.unique().email(),
            status: RsvpStatus::Yes,
            submitted_at: laravel::now(),
        })
    }
}
