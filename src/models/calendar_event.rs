use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Calendar, User};

#[model]
pub struct CalendarEvent {
    pub id: i64,
    pub calendar_id: i64,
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
    pub rrule: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub calendar: BelongsTo<Calendar>,
}

pub struct CalendarEventPolicy;

#[policy]
impl CalendarEventPolicy {
    pub async fn update(user: &User, calendar_event: &CalendarEvent) -> laravel::Result<bool> {
        let calendar = Calendar::find_or_fail(calendar_event.calendar_id).await?;

        Ok(calendar.user_id == user.id)
    }

    pub async fn delete(user: &User, calendar_event: &CalendarEvent) -> laravel::Result<bool> {
        Self::update(user, calendar_event).await
    }
}

#[factory(CalendarEvent)]
pub struct CalendarEventFactory;

impl CalendarEventFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<CalendarEvent> {
        create!(CalendarEvent {
            calendar: Calendar::factory(),
            title: fake.sentence(),
            description: fake.paragraph(),
            location: fake.city(),
            start_at: laravel::now(),
            timezone: "UTC",
        })
    }
}
