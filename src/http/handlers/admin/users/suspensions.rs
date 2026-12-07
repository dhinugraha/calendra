use laravel::model::update;
use laravel::prelude::*;

use crate::models::User;

pub async fn store(Authenticated(admin): Authenticated<User>, mut user: User) -> laravel::Result<Redirect> {
    laravel::abort_if(admin.id == user.id, 403)?;

    update!(user { suspended_at: laravel::now() }).await?;

    Ok(redirect!(super::index))
}

pub async fn destroy(mut user: User) -> laravel::Result<Redirect> {
    update!(user { suspended_at: None::<laravel::time::Timestamp> }).await?;

    Ok(redirect!(super::index))
}
