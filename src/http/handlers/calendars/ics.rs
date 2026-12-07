use laravel::http::Download;

use crate::actions::ics;
use crate::models::{Calendar, CalendarEvent};

pub async fn show(calendar: Calendar) -> laravel::Result<Download> {
    let events = CalendarEvent::query()
        .filter(CalendarEvent::calendar_id.eq(calendar.id))
        .order_by(CalendarEvent::start_at.asc())
        .get()
        .await?;

    let ics_events: Vec<ics::IcsEvent> = events.iter().map(ics::IcsEvent::from).collect();
    let body = ics::calendar(&ics_events, Some(&calendar.name));

    Ok(Download::new(format!("{}.ics", calendar.name), body).content_type("text/calendar"))
}
