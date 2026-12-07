use app::models::{Calendar, Event, User};
use laravel::testing::prelude::*;

#[laravel::test]
async fn an_admin_can_log_in_with_their_password(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.post("/admin/login")
        .form([("email", admin.email.as_str()), ("password", "password")])
        .await
        .assert_redirect_to("/admin");

    Ok(())
}

#[laravel::test]
async fn a_regular_user_cannot_log_in_through_admin_login(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/admin/login")
        .form([("email", user.email.as_str()), ("password", "anything")])
        .await
        .assert_invalid(&["email"]);

    Ok(())
}

#[laravel::test]
async fn a_suspended_admin_cannot_log_in(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().suspended().create().await?;

    app.post("/admin/login")
        .form([("email", admin.email.as_str()), ("password", "password")])
        .await
        .assert_invalid(&["email"]);

    Ok(())
}

#[laravel::test]
async fn guests_cannot_reach_the_admin_area(app: Application) {
    app.get("/admin").await.assert_redirect_to("/admin/login");
}

#[laravel::test]
async fn a_regular_user_cannot_reach_the_admin_area(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/admin").acting_as(&user).await.assert_redirect_to("/admin/login");

    Ok(())
}

#[laravel::test]
async fn a_suspended_admins_session_loses_access_immediately(app: Application) -> laravel::Result<()> {
    let mut admin = User::factory().admin().create().await?;

    let login = app
        .post("/admin/login")
        .form([("email", admin.email.as_str()), ("password", "password")])
        .await;

    app.get("/admin").with_cookies_from(&login).await.assert_ok();

    app.assert_database_has("users", json!({ "id": admin.id }))
        .await;

    laravel::model::update!(admin { suspended_at: laravel::now() }).await?;

    app.get("/admin")
        .with_cookies_from(&login)
        .await
        .assert_redirect_to("/admin/login");

    Ok(())
}

#[laravel::test]
async fn an_admin_can_see_aggregate_stats(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let owner = User::factory().create().await?;
    Event::factory().for_(Event::user, &owner).create().await?;

    app.get("/admin")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Dashboard")
        .has("total_events");

    Ok(())
}

#[laravel::test]
async fn an_admin_can_suspend_and_unsuspend_a_user(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let user = User::factory().create().await?;

    app.post(&format!("/admin/users/{}/suspend", user.id))
        .acting_as(&admin)
        .await
        .assert_redirect();

    app.assert_database_has("users", json!({ "id": user.id })).await;
    let suspended = User::find(user.id).await?.unwrap();
    assert!(suspended.suspended_at.is_some());

    app.delete(&format!("/admin/users/{}/suspend", user.id))
        .acting_as(&admin)
        .await
        .assert_redirect();

    let unsuspended = User::find(user.id).await?.unwrap();
    assert!(unsuspended.suspended_at.is_none());

    Ok(())
}

#[laravel::test]
async fn an_admin_cannot_suspend_themselves(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.post(&format!("/admin/users/{}/suspend", admin.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn an_admin_can_delete_any_event_or_calendar(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let owner = User::factory().create().await?;
    let event = Event::factory().for_(Event::user, &owner).create().await?;
    let calendar = Calendar::factory().for_(Calendar::user, &owner).create().await?;

    app.delete(&format!("/admin/events/{}", event.slug))
        .acting_as(&admin)
        .await
        .assert_redirect();
    app.assert_model_missing(&event).await;

    app.delete(&format!("/admin/calendars/{}", calendar.slug))
        .acting_as(&admin)
        .await
        .assert_redirect();
    app.assert_model_missing(&calendar).await;

    Ok(())
}
