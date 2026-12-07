use app::models::User;
use laravel::auth::social;
use laravel::testing::prelude::*;

#[laravel::test]
async fn a_new_oidc_user_is_created_on_first_login(app: Application) {
    let _social = social::fake().with(
        "oidc",
        social::User::fake("oidc-123").name("Taylor Otwell").verified_email("taylor@example.com"),
    );

    let response = app.get("/auth/oidc/callback").await;

    response.assert_redirect_to("/dashboard");

    app.assert_database_has(
        "users",
        json!({ "email": "taylor@example.com", "provider_id": "oidc-123", "is_super_admin": false }),
    )
    .await;
}

#[laravel::test]
async fn an_oidc_login_cannot_grant_admin_access_by_matching_an_admins_email(
    app: Application,
) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    let _social = social::fake().with(
        "oidc",
        social::User::fake("attacker-sub").verified_email(admin.email.as_str()),
    );

    let response = app.get("/auth/oidc/callback").await;

    response.assert_redirect_to("/login");

    app.get("/dashboard").with_cookies_from(&response).await.assert_redirect_to("/login");
    app.get("/admin").with_cookies_from(&response).await.assert_redirect_to("/admin/login");

    Ok(())
}

#[laravel::test]
async fn a_suspended_users_oidc_login_is_rejected(app: Application) -> laravel::Result<()> {
    let user = User::factory().suspended().create().await?;

    let _social = social::fake().with(
        "oidc",
        social::User::fake("suspended-sub").verified_email(user.email.as_str()),
    );

    let response = app.get("/auth/oidc/callback").await;

    response.assert_redirect_to("/login");
    app.get("/dashboard").with_cookies_from(&response).await.assert_redirect_to("/login");

    Ok(())
}

#[laravel::test]
async fn an_unverified_email_cannot_link_to_an_existing_account(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    let _social = social::fake().with(
        "oidc",
        social::User::fake("some-sub").unverified_email(user.email.as_str()),
    );

    let response = app.get("/auth/oidc/callback").await;

    response.assert_redirect_to("/login");
    app.assert_database_count("users", 1).await;

    Ok(())
}
