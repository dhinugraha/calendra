use laravel::auth::Auth;
use laravel::http::{Next, middleware};
use laravel::prelude::*;

use crate::models::User;

#[middleware]
pub async fn require_super_admin(
    auth: Auth<User>,
    request: Request,
    next: Next,
) -> laravel::Result<Response> {
    let admin = auth.user().await?.is_some_and(|user| user.is_super_admin);

    if !admin {
        return Ok(Redirect::to("/admin/login").into_response());
    }

    Ok(next.run(request).await)
}
