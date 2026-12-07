use laravel::auth::Auth;
use laravel::auth::social::{self, Provider};
use laravel::model::create;
use laravel::prelude::*;

use crate::http::handlers::dashboard;
use crate::http::handlers::login;
use crate::models::User;

pub async fn redirect(Params(provider): Params<Provider>) -> laravel::Result<Redirect> {
    social::redirect(provider)
}

pub async fn callback(
    Params(provider): Params<Provider>,
    auth: Auth<User>,
) -> laravel::Result<Redirect> {
    let profile = match social::user(provider).await {
        Ok(profile) => profile,
        Err(social::Error::Denied) => return Ok(redirect!(login::show)),
        Err(error) => return Err(error.into()),
    };

    let Some(user) = find_or_create_user(&profile).await? else {
        return Ok(redirect!(login::show).with("status", "We couldn't confirm your email address."));
    };

    // Super admins only ever authenticate through /admin/login. Block this before `auth.login`
    // runs, so an identity provider that can assert an admin's email can never grant admin access.
    if user.is_super_admin {
        return Ok(redirect!(login::show).with("status", "This account signs in at /admin/login, not here."));
    }

    if user.suspended_at.is_some() {
        return Ok(redirect!(login::show).with("status", "This account has been suspended."));
    }

    auth.login(&user).remember(true).await?;

    Ok(Redirect::intended(dashboard::show, ()))
}

async fn find_or_create_user(profile: &social::User) -> laravel::Result<Option<User>> {
    let linked = User::first_where(
        User::provider.eq(&profile.provider) & User::provider_id.eq(&profile.id),
    )
    .await?;

    if linked.is_some() {
        return Ok(linked);
    }

    let Some(email) = profile.verified_email() else {
        return Ok(None);
    };

    if let Some(user) = User::first_where(User::email.eq(email)).await? {
        return Ok(Some(user));
    }

    let user = create!(User {
        name: profile.name.as_deref().unwrap_or(email),
        email,
        email_verified_at: laravel::now(),
        provider: &profile.provider,
        provider_id: &profile.id,
    })
    .await?;

    Ok(Some(user))
}
