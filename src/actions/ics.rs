use laravel::prelude::*;
use laravel::time::Timestamp;

use crate::models::{CalendarEvent, Event};

pub struct IcsEvent {
    pub uid: String,
    pub title: String,
    pub description: Option<String>,
    pub location: Option<String>,
    pub all_day: bool,
    pub start_at: Timestamp,
    pub end_at: Option<Timestamp>,
    pub rrule: Option<String>,
}

impl From<&Event> for IcsEvent {
    fn from(event: &Event) -> Self {
        Self {
            uid: format!("event-{}@calendra", event.id),
            title: event.title.clone(),
            description: event.description.clone(),
            location: event.location.clone(),
            all_day: event.all_day,
            start_at: event.start_at,
            end_at: event.end_at,
            rrule: event.rrule.clone(),
        }
    }
}

impl From<&CalendarEvent> for IcsEvent {
    fn from(event: &CalendarEvent) -> Self {
        Self {
            uid: format!("calendar-event-{}@calendra", event.id),
            title: event.title.clone(),
            description: event.description.clone(),
            location: event.location.clone(),
            all_day: event.all_day,
            start_at: event.start_at,
            end_at: event.end_at,
            rrule: event.rrule.clone(),
        }
    }
}

pub fn calendar(events: &[IcsEvent], name: Option<&str>) -> String {
    let mut lines = vec![
        "BEGIN:VCALENDAR".to_owned(),
        "VERSION:2.0".to_owned(),
        "PRODID:-//Calendra//ID".to_owned(),
        "CALSCALE:GREGORIAN".to_owned(),
    ];

    if let Some(name) = name {
        lines.push(format!("X-WR-CALNAME:{}", escape(name)));
    }

    let stamp = instant(&laravel::now().timestamp());

    for event in events {
        lines.push("BEGIN:VEVENT".to_owned());
        lines.push(format!("UID:{}", event.uid));
        lines.push(format!("DTSTAMP:{stamp}"));

        if event.all_day {
            let end = event.end_at.unwrap_or(event.start_at).plus(1.days());
            lines.push(format!("DTSTART;VALUE=DATE:{}", date(&event.start_at)));
            lines.push(format!("DTEND;VALUE=DATE:{}", date(&end)));
        } else {
            lines.push(format!("DTSTART:{}", instant(&event.start_at)));

            if let Some(end_at) = event.end_at {
                lines.push(format!("DTEND:{}", instant(&end_at)));
            }
        }

        if let Some(rrule) = &event.rrule {
            if !rrule.is_empty() {
                lines.push(format!("RRULE:{rrule}"));
            }
        }

        lines.push(format!("SUMMARY:{}", escape(&event.title)));

        if let Some(description) = &event.description {
            lines.push(format!("DESCRIPTION:{}", escape(description)));
        }

        if let Some(location) = &event.location {
            lines.push(format!("LOCATION:{}", escape(location)));
        }

        lines.push("END:VEVENT".to_owned());
    }

    lines.push("END:VCALENDAR".to_owned());
    lines.join("\r\n")
}

fn instant(timestamp: &Timestamp) -> String {
    timestamp.format("%Y%m%dT%H%M%SZ").to_string()
}

fn date(timestamp: &Timestamp) -> String {
    timestamp.format("%Y%m%d").to_string()
}

fn escape(value: &str) -> String {
    value
        .replace('\\', "\\\\")
        .replace('\n', "\\n")
        .replace(',', "\\,")
        .replace(';', "\\;")
}
