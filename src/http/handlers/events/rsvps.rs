use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::InvalidInput;

use crate::actions::captcha;
use crate::config::services::CaptchaConfig;
use crate::models::{Event, Rsvp, RsvpStatus};

#[laravel::input(fills = Rsvp)]
#[validate(anyone)]
pub struct RsvpInput {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(email, max_length(255))]
    pub email: Option<String>,
    pub status: RsvpStatus,
    #[validate(min_value(0), max_value(50))]
    pub guests: i64,
    #[validate(max_length(1000))]
    pub note: Option<String>,
    #[fill(skip)]
    pub captcha_token: Option<String>,
}

pub async fn store(event: Event, Valid(input): Valid<RsvpInput>) -> laravel::Result<Redirect> {
    laravel::abort_if(!event.collect_rsvp, 404)?;

    let config = laravel::config();
    let captcha_config = config.section::<CaptchaConfig>();
    if !captcha::verify(captcha_config, input.captcha_token.as_deref()).await {
        Err(InvalidInput::new().with("captcha_token", "Please complete the captcha and try again."))?;
    }

    create!(Rsvp {
        event: &event,
        submitted_at: laravel::now(),
        ..input
    })
    .await?;

    Ok(redirect!(super::show, &event).with("status", "Thanks for your RSVP!"))
}
