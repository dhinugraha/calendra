use laravel::http::Download;

use crate::actions::ics;
use crate::models::Event;

pub async fn show(event: Event) -> Download {
    let ics_event = ics::IcsEvent::from(&event);
    let body = ics::calendar(&[ics_event], Some(&event.title));

    Download::new(format!("{}.ics", event.title), body).content_type("text/calendar")
}
