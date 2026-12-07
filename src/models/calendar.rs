use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{CalendarEvent, Subscription, User};

#[model]
pub struct Calendar {
    pub id: i64,
    pub user_id: i64,
    pub name: String,
    pub description: Option<String>,
    #[default]
    pub color: String,
    #[default]
    pub views_count: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[has_many]
    pub events: HasMany<CalendarEvent>,
    #[has_many]
    pub subscriptions: HasMany<Subscription>,
}

pub struct CalendarPolicy;

#[policy]
impl CalendarPolicy {
    pub fn update(user: &User, calendar: &Calendar) -> bool {
        user.id == calendar.user_id
    }

    pub fn delete(user: &User, calendar: &Calendar) -> bool {
        user.id == calendar.user_id
    }
}

#[factory(Calendar)]
pub struct CalendarFactory;

impl CalendarFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Calendar> {
        create!(Calendar {
            user: User::factory(),
            name: fake.sentence(),
            description: fake.paragraph(),
        })
    }
}
