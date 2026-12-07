use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

#[derive(Debug, Clone, Section)]
pub struct OidcConfig {
    #[env("OIDC_AUTHORIZE_URL", required)]
    pub authorize_url: String,
    #[env("OIDC_TOKEN_URL", required)]
    pub token_url: String,
    #[env("OIDC_USERINFO_URL", required)]
    pub userinfo_url: String,
}
