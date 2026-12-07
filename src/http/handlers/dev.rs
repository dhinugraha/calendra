use laravel::auth::Auth;
use laravel::prelude::*;

use crate::models::User;

/// Signs in as the seeded test user. Only answers in local development, so
/// end-to-end tests work without a live OIDC provider.
pub async fn login(auth: Auth<User>) -> laravel::Result<Redirect> {
    laravel::abort_if(!laravel::config().app.env.is_local(), 404)?;

    let Some(user) = User::first_where(User::email.eq("test@example.com")).await? else {
        laravel::abort!(404, "Run `laravel db:seed` first.");
    };

    laravel::abort_if(user.suspended_at.is_some(), 403)?;

    auth.login(&user).await?;

    Ok(Redirect::to("/dashboard"))
}
