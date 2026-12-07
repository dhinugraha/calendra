use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::{PreventRequestForgery, Throttle};
use laravel::prelude::*;
use laravel::routing::{Action, resource};

use crate::http::handlers::admin;
use crate::http::handlers::{calendars, dashboard, dev, events, login, social, welcome};
use crate::http::middleware::{EnsureNotSuspended, RequireSuperAdmin};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.get("/dev/login", dev::login);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", login::show);
        route.get("/auth/{provider}/redirect", social::redirect);
        route.get("/auth/{provider}/callback", social::callback);
    });

    route.middleware((Authenticate, EnsureNotSuspended)).group(|route| {
        route.post("/logout", login::logout);
        route.get("/dashboard", dashboard::show);

        resource!(events).without_middleware_for::<Authenticate>([Action::Show]);
        resource!(events::rsvps::{store})
            .without_middleware::<Authenticate>()
            .middleware(Throttle::per_minute(10));
        resource!(calendars).without_middleware_for::<Authenticate>([Action::Show]);
        resource!(calendars::events);
        resource!(calendars::subscriptions::{store})
            .without_middleware::<Authenticate>()
            .middleware(Throttle::per_minute(10));
    });

    route.get("/events/{event}/ics", events::ics::show);
    route.get("/calendars/{calendar}/ics", calendars::ics::show);

    route.prefix("/admin").group(|route| {
        route.get("/login", admin::auth::show);
        route.post("/login", admin::auth::login);
        route.post("/logout", admin::auth::logout);

        route.middleware(RequireSuperAdmin).group(|route| {
            use admin::{calendars, events, users};

            route.get("/", admin::dashboard::show);

            resource!(users::{index, destroy});
            route.post("/users/{user}/suspend", users::suspensions::store);
            route.delete("/users/{user}/suspend", users::suspensions::destroy);

            resource!(events::{index, destroy});
            resource!(calendars::{index, destroy});
        });
    });

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
