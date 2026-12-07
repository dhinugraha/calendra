use laravel::foundation::ApplicationBuilder;
use laravel::{Application, inertia, model};

use crate::config::services::{OidcConfig, TrustedProxiesConfig};
use crate::http::middleware::{HandleInertiaRequests, example_middleware};
use crate::models::User;
use crate::routes;
use crate::social::Oidc;

laravel::db::migrations!(fn migrations = "database/migrations");

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(migrations())
        .with_schema(laravel::db::schema!("database/schema"))
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_services(|app| {
            app.social().extend("oidc", |config| {
                Oidc::from_config(&config.section::<OidcConfig>())
            });
        })
        .with_routing(|routing, _| {
            routing
                .web(routes::web::routes)
                .api(routes::api::routes)
                .channels(routes::channels::routes)
                .health("/up");
        })
        .with_middleware(|middleware, config| {
            // Behind a reverse proxy (Fly.io's edge, nginx, a load balancer) that terminates TLS
            // and forwards to the app over plain HTTP, the original scheme arrives in
            // `X-Forwarded-Proto`. Without trusting it, every URL the app builds (OIDC
            // redirect_uri, share links, .ics links) comes out as `http://`, which breaks against
            // an IdP that only has the `https://` one registered.
            //
            // Left unset (the default), no proxy is trusted and these headers are stripped — the
            // safe default for a bare server with nothing in front of it. Set TRUSTED_PROXIES only
            // on a host where something you control actually sits between the internet and this
            // app; otherwise a client can forge its own IP and bypass the RSVP/subscription
            // rate limit.
            middleware
                .try_trust_proxies(config.section::<TrustedProxiesConfig>().list())
                .expect("TRUSTED_PROXIES must be IP addresses, networks (e.g. \"10.0.0.0/8\"), or \"*\"");

            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests))
                    .append(example_middleware);
            });
        })
}

pub fn create() -> Application {
    configure().create()
}
