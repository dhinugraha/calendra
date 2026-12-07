use serde::Deserialize;

use crate::config::services::CaptchaConfig;

#[derive(Debug, Deserialize)]
struct VerifyResponse {
    success: bool,
}

/// Verifies a captcha token server-side against the configured provider.
///
/// Returns `true` when the driver is "off" (nothing to check), or when the
/// provider confirms the token. Returns `false` on a missing token, a missing
/// secret key, a provider-reported failure, or a network/transport error —
/// callers should treat all of those as "reject the submission".
pub async fn verify(config: &CaptchaConfig, token: Option<&str>) -> bool {
    let verify_url = match config.driver() {
        "turnstile" => "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        "recaptcha" => "https://www.google.com/recaptcha/api/siteverify",
        _ => return true,
    };

    let Some(secret) = config.secret_key.as_deref() else {
        tracing::warn!("CAPTCHA_DRIVER is set but CAPTCHA_SECRET_KEY is missing; rejecting submission");
        return false;
    };

    let Some(token) = token.filter(|token| !token.is_empty()) else {
        return false;
    };

    let response = reqwest::Client::new()
        .post(verify_url)
        .form(&[("secret", secret), ("response", token)])
        .send()
        .await;

    match response {
        Ok(response) => response
            .json::<VerifyResponse>()
            .await
            .map(|body| body.success)
            .unwrap_or(false),
        Err(error) => {
            tracing::warn!(%error, "captcha verification request failed");
            false
        }
    }
}
