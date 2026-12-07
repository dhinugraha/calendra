use laravel::db::seeder;
use laravel::model::create;
use laravel::prelude::*;

use crate::models::{Calendar, Event, User};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let user = create!(User::factory() {
        name: "Test User",
        email: "test@example.com",
    })
    .await?;

    create!(Event {
        user: &user,
        title: "Calendra Launch Party",
        description: "Come celebrate the launch over food and drinks.",
        location: "Jakarta",
        start_at: laravel::now().plus(7.days()),
        timezone: "Asia/Jakarta",
    })
    .await?;

    let calendar = create!(Calendar {
        user: &user,
        name: "Calendra Team Calendar",
        description: "Everything the team is up to.",
    })
    .await?;

    create!(calendar.events() {
        title: "Weekly Sync",
        start_at: laravel::now().plus(1.days()),
        timezone: "Asia/Jakarta",
        rrule: "FREQ=WEEKLY;BYDAY=MO",
    })
    .await?;

    Ok(())
}
