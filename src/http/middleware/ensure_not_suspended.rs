use laravel::auth::Auth;
use laravel::http::{Next, middleware};
use laravel::prelude::*;

use crate::models::User;

#[middleware]
pub async fn ensure_not_suspended(auth: Auth<User>, request: Request, next: Next) -> laravel::Result<Response> {
    if let Some(user) = auth.user().await? {
        if user.suspended_at.is_some() {
            auth.logout().await?;

            return Ok(Redirect::to("/login").with("status", "This account has been suspended.").into_response());
        }
    }

    Ok(next.run(request).await)
}
