use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Inertia, Page, props};
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::validation::ValidRequest;

use crate::http::handlers::admin::dashboard;
use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct AdminLogin {
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
    #[validate(required)]
    pub password: Password,
}

pub async fn show() -> Page {
    inertia::render("Admin/Login", props! {})
}

pub async fn login(auth: Auth<User>, login: ValidRequest<AdminLogin>) -> laravel::Result<Redirect> {
    let limit = Limit::per_minute(5);
    let key = format!("admin-login:{}|{}", login.email, login.request().ip());

    rate_limit::check(&key, limit).await??;

    let attempt = auth.attempt(&login.email, &login.password).await;

    let user = match attempt {
        Ok(user) if user.is_super_admin && user.suspended_at.is_none() => user,
        Ok(_) => {
            auth.logout().await?;
            rate_limit::hit(&key, limit).await?;
            laravel::validation::invalid!(email => "These credentials do not match our records.");
        }
        Err(error) => {
            rate_limit::hit(&key, limit).await?;
            return Err(error);
        }
    };

    rate_limit::clear(&key).await?;

    let _ = user;

    Ok(Redirect::intended(dashboard::show, ()))
}

pub async fn logout(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;

    inertia.clear_history();

    Ok(Redirect::to("/admin/login"))
}
