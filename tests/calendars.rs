use app::models::{Calendar, CalendarEvent, User};
use laravel::testing::prelude::*;

#[laravel::test]
async fn users_can_create_a_calendar(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/calendars")
        .acting_as(&user)
        .form([("name", "Team Events"), ("color", "#9FE436")])
        .await
        .assert_redirect();

    app.assert_database_has("calendars", json!({ "user_id": user.id, "name": "Team Events" }))
        .await;

    Ok(())
}

#[laravel::test]
async fn anyone_can_view_a_public_calendar_by_its_slug(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let calendar = Calendar::factory().for_(Calendar::user, &owner).create().await?;

    app.get(&format!("/calendars/{}", calendar.slug))
        .await
        .assert_ok()
        .assert_inertia()
        .component("Calendars/Show");

    Ok(())
}

#[laravel::test]
async fn a_calendar_cannot_be_looked_up_by_its_numeric_id(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let calendar = Calendar::factory().for_(Calendar::user, &owner).create().await?;

    app.get(&format!("/calendars/{}", calendar.id)).await.assert_not_found();

    Ok(())
}

#[laravel::test]
async fn anyone_can_subscribe_to_a_calendar(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let calendar = Calendar::factory().for_(Calendar::user, &owner).create().await?;

    app.post(&format!("/calendars/{}/subscriptions", calendar.slug))
        .form([("email", "fan@example.com")])
        .await
        .assert_redirect();

    app.assert_database_has(
        "subscriptions",
        json!({ "calendar_id": calendar.id, "email": "fan@example.com" }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn a_stranger_cannot_delete_another_users_calendar(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let stranger = User::factory().create().await?;
    let calendar = Calendar::factory().for_(Calendar::user, &owner).create().await?;

    app.delete(&format!("/calendars/{}", calendar.slug))
        .acting_as(&stranger)
        .await
        .assert_forbidden();

    app.assert_model_exists(&calendar).await;

    Ok(())
}

#[laravel::test]
async fn only_the_owner_can_add_events_to_their_calendar(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let stranger = User::factory().create().await?;
    let calendar = Calendar::factory().for_(Calendar::user, &owner).create().await?;

    app.post(&format!("/calendars/{}/events", calendar.slug))
        .acting_as(&stranger)
        .form([
            ("title", "Sneaky Event"),
            ("start_at", "2027-01-01T10:00:00Z"),
            ("timezone", "UTC"),
            ("color", "#9FE436"),
            ("all_day", "false"),
        ])
        .await
        .assert_forbidden();

    app.post(&format!("/calendars/{}/events", calendar.slug))
        .acting_as(&owner)
        .form([
            ("title", "Team Standup"),
            ("start_at", "2027-01-01T10:00:00Z"),
            ("timezone", "UTC"),
            ("color", "#9FE436"),
            ("all_day", "false"),
        ])
        .await
        .assert_redirect();

    app.assert_database_has(
        "calendar_events",
        json!({ "calendar_id": calendar.id, "title": "Team Standup" }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn a_calendar_event_scoped_to_another_calendar_is_not_found(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let calendar_a = Calendar::factory().for_(Calendar::user, &owner).create().await?;
    let calendar_b = Calendar::factory().for_(Calendar::user, &owner).create().await?;
    let event = CalendarEvent::factory().for_(CalendarEvent::calendar, &calendar_a).create().await?;

    app.get(&format!("/calendars/{}/events/{}/edit", calendar_b.slug, event.id))
        .acting_as(&owner)
        .await
        .assert_not_found();

    Ok(())
}
