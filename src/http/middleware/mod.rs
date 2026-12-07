mod ensure_not_suspended;
mod handle_inertia_requests;
mod require_super_admin;

use laravel::http::{Next, middleware};
use laravel::prelude::*;

pub use ensure_not_suspended::ensure_not_suspended as EnsureNotSuspended;
pub use handle_inertia_requests::HandleInertiaRequests;
pub use require_super_admin::require_super_admin as RequireSuperAdmin;

#[middleware]
pub async fn example_middleware(request: Request, next: Next) -> Response {
    next.run(request).await
}
