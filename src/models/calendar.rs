use laravel::auth::policy;
use laravel::model::{BelongsTo, Draft, Faker, HasMany, Hooks, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{CalendarEvent, Subscription, User};

#[model(hooks, route_key = "slug")]
pub struct Calendar {
    pub id: i64,
    pub slug: String,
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

impl Hooks for Calendar {
    async fn creating(calendar: &mut Draft<Self>) -> laravel::Result<()> {
        if calendar.get(Calendar::slug).is_some() {
            return Ok(());
        }

        for _ in 0..5 {
            let slug = laravel::str::random(12);

            if !Calendar::query().filter(Calendar::slug.eq(&slug)).exists().await? {
                calendar.set(Calendar::slug, slug);
                return Ok(());
            }
        }

        laravel::abort!(500, "Could not generate a unique calendar slug.")
    }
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
