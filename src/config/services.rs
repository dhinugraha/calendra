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

#[derive(Debug, Clone, Section)]
pub struct CaptchaConfig {
    /// "off", "turnstile", or "recaptcha". Anything else is treated as "off".
    #[env("CAPTCHA_DRIVER")]
    pub driver: Option<String>,
    /// Public key, sent to the browser to render the widget.
    #[env("CAPTCHA_SITE_KEY")]
    pub site_key: Option<String>,
    /// Private key, used server-side only to verify a submitted token.
    #[env("CAPTCHA_SECRET_KEY")]
    pub secret_key: Option<String>,
}

impl CaptchaConfig {
    pub fn driver(&self) -> &str {
        match self.driver.as_deref() {
            Some("turnstile") => "turnstile",
            Some("recaptcha") => "recaptcha",
            _ => "off",
        }
    }
}
