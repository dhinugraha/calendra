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
    let user = auth.user().await?;
    let admin = user.as_ref().is_some_and(|user| user.is_super_admin && user.suspended_at.is_none());

    if !admin {
        // A suspended admin's session is still logged in but no longer privileged; clear it so
        // the suspension takes effect immediately instead of only on their next login attempt.
        if user.is_some_and(|user| user.is_super_admin) {
            auth.logout().await?;
        }

        return Ok(Redirect::to("/admin/login").into_response());
    }

    Ok(next.run(request).await)
}
