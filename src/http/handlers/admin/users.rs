pub mod suspensions;

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::User;

pub async fn index() -> laravel::Result<Page> {
    let users = User::query()
        .with_count((User::events, User::calendars))
        .order_by(User::created_at.desc())
        .get()
        .await?;

    Ok(inertia::render("Admin/Users/Index", props! { users }))
}

pub async fn destroy(Authenticated(admin): Authenticated<User>, user: User) -> laravel::Result<Redirect> {
    laravel::abort_if(admin.id == user.id, 403)?;

    user.delete().await?;

    Ok(redirect!(index))
}
