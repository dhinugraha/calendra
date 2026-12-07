use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::Calendar;

#[model]
pub struct Subscription {
    pub id: i64,
    pub calendar_id: i64,
    pub email: String,
    pub subscribed_at: Timestamp,

    #[belongs_to]
    pub calendar: BelongsTo<Calendar>,
}

#[factory(Subscription)]
pub struct SubscriptionFactory;

impl SubscriptionFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Subscription> {
        create!(Subscription {
            calendar: Calendar::factory(),
            email: fake.unique().email(),
            subscribed_at: laravel::now(),
        })
    }
}
