use app::models::{Event, User};
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_to_log_in_before_creating_an_event(app: Application) {
    app.get("/events/create").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn users_can_create_an_event(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/events")
        .acting_as(&user)
        .form([
            ("title", "Launch Party"),
            ("start_at", "2027-01-01T10:00:00Z"),
            ("timezone", "UTC"),
            ("color", "#9FE436"),
            ("all_day", "false"),
            ("collect_rsvp", "false"),
        ])
        .await
        .assert_redirect();

    app.assert_database_has(
        "events",
        json!({ "user_id": user.id, "title": "Launch Party" }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn creating_an_event_requires_a_title(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/events")
        .acting_as(&user)
        .form([
            ("title", ""),
            ("start_at", "2027-01-01T10:00:00Z"),
            ("timezone", "UTC"),
            ("color", "#9FE436"),
        ])
        .await
        .assert_invalid(&["title"]);

    Ok(())
}

#[laravel::test]
async fn anyone_can_view_a_public_event_by_its_slug(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let event = Event::factory().for_(Event::user, &owner).create().await?;

    app.get(&format!("/events/{}", event.slug))
        .await
        .assert_ok()
        .assert_inertia()
        .component("Events/Show");

    Ok(())
}

#[laravel::test]
async fn an_event_cannot_be_looked_up_by_its_numeric_id(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let event = Event::factory().for_(Event::user, &owner).create().await?;

    app.get(&format!("/events/{}", event.id)).await.assert_not_found();

    Ok(())
}

#[laravel::test]
async fn only_the_owner_sees_rsvp_details_on_the_event_page(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let stranger = User::factory().create().await?;
    let event = Event::factory().for_(Event::user, &owner).create().await?;

    app.post(&format!("/events/{}/rsvps", event.slug))
        .form([
            ("name", "Jane Guest"),
            ("email", "jane@example.com"),
            ("status", "yes"),
            ("guests", "0"),
        ])
        .await
        .assert_redirect();

    app.get(&format!("/events/{}", event.slug))
        .acting_as(&owner)
        .await
        .assert_ok()
        .assert_see("Jane Guest");

    app.get(&format!("/events/{}", event.slug))
        .acting_as(&stranger)
        .await
        .assert_ok()
        .assert_dont_see("Jane Guest");

    app.get(&format!("/events/{}", event.slug))
        .await
        .assert_ok()
        .assert_dont_see("Jane Guest");

    Ok(())
}

#[laravel::test]
async fn a_stranger_cannot_update_another_users_event(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let stranger = User::factory().create().await?;
    let event = Event::factory().for_(Event::user, &owner).create().await?;

    app.put(&format!("/events/{}", event.slug))
        .acting_as(&stranger)
        .form([
            ("title", "Hijacked"),
            ("start_at", "2027-01-01T10:00:00Z"),
            ("timezone", "UTC"),
            ("color", "#9FE436"),
            ("all_day", "false"),
            ("collect_rsvp", "false"),
        ])
        .await
        .assert_forbidden();

    app.assert_database_missing("events", json!({ "id": event.id, "title": "Hijacked" }))
        .await;

    Ok(())
}

#[laravel::test]
async fn a_stranger_cannot_delete_another_users_event(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let stranger = User::factory().create().await?;
    let event = Event::factory().for_(Event::user, &owner).create().await?;

    app.delete(&format!("/events/{}", event.slug))
        .acting_as(&stranger)
        .await
        .assert_forbidden();

    app.assert_model_exists(&event).await;

    Ok(())
}

#[laravel::test]
async fn the_owner_can_delete_their_own_event(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let event = Event::factory().for_(Event::user, &owner).create().await?;

    app.delete(&format!("/events/{}", event.slug))
        .acting_as(&owner)
        .await
        .assert_redirect();

    app.assert_model_missing(&event).await;

    Ok(())
}
