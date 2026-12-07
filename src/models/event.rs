use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Rsvp, RsvpStatus, User};

#[model]
pub struct Event {
    pub id: i64,
    pub user_id: i64,
    pub title: String,
    pub description: Option<String>,
    pub location: Option<String>,
    #[default]
    pub all_day: bool,
    pub start_at: Timestamp,
    pub end_at: Option<Timestamp>,
    #[default]
    pub timezone: String,
    #[default]
    pub color: String,
    #[default]
    pub collect_rsvp: bool,
    pub rrule: Option<String>,
    #[default]
    pub views_count: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[has_many]
    pub rsvps: HasMany<Rsvp>,
    #[has_many(filter = Rsvp::status.eq(RsvpStatus::Yes))]
    pub rsvps_yes: HasMany<Rsvp>,
    #[has_many(filter = Rsvp::status.eq(RsvpStatus::Maybe))]
    pub rsvps_maybe: HasMany<Rsvp>,
    #[has_many(filter = Rsvp::status.eq(RsvpStatus::No))]
    pub rsvps_no: HasMany<Rsvp>,
}

pub struct EventPolicy;

#[policy]
impl EventPolicy {
    pub fn update(user: &User, event: &Event) -> bool {
        user.id == event.user_id
    }

    pub fn delete(user: &User, event: &Event) -> bool {
        user.id == event.user_id
    }
}

#[factory(Event)]
pub struct EventFactory;

impl EventFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Event> {
        create!(Event {
            user: User::factory(),
            title: fake.sentence(),
            description: fake.paragraph(),
            location: fake.city(),
            start_at: laravel::now(),
            timezone: "UTC",
        })
    }
}
