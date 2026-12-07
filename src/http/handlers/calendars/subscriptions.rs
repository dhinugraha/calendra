use laravel::model::create;
use laravel::prelude::*;

use crate::models::{Calendar, Subscription};

#[laravel::input(fills = Subscription)]
#[validate(anyone)]
pub struct SubscriptionInput {
    #[validate(required, email, max_length(255))]
    pub email: String,
}

pub async fn store(calendar: Calendar, Valid(input): Valid<SubscriptionInput>) -> laravel::Result<Redirect> {
    Subscription::update_or_create(
        Subscription::calendar_id.eq(calendar.id) & Subscription::email.eq(&input.email),
        create!(Subscription { subscribed_at: laravel::now(), .. }),
    )
    .await?;

    Ok(redirect!(super::show, &calendar).with("status", "You're subscribed!"))
}
