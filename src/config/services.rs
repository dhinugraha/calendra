use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

#[derive(Debug, Clone, Section)]
pub struct TrustedProxiesConfig {
    /// Comma-separated IPs/networks (e.g. "10.0.0.0/8"), or "*" to trust whatever connects to the
    /// app. Empty (the default) trusts no proxy, so `X-Forwarded-*` headers are stripped — correct
    /// for a bare server with no reverse proxy in front of it. Set this only on a host where
    /// something you control (Fly's edge, nginx, a load balancer) sits between the internet and
    /// this app; otherwise a client can forge its own IP and bypass IP-based rate limiting.
    #[env("TRUSTED_PROXIES")]
    pub trusted_proxies: Option<String>,
}

impl TrustedProxiesConfig {
    pub fn list(&self) -> Vec<&str> {
        self.trusted_proxies
            .as_deref()
            .unwrap_or("")
            .split(',')
            .map(str::trim)
            .filter(|proxy| !proxy.is_empty())
            .collect()
    }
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
