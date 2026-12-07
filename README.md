# Calendra

Add-to-calendar, RSVP, and subscription-calendar tool. Create an event or a calendar, share a link, and let people add it to Google Calendar, Outlook, Office 365, or Yahoo, download an `.ics` file, RSVP, or subscribe by email — no account needed on their end.

Built as a [Laravel for Rust](https://laravel.com/rust) application: Axum + Tokio on the backend, Inertia + React + TypeScript + Tailwind v4 on the frontend, PostgreSQL for storage.

<p align="center">
  <img src="docs/screenshots/landing.svg" width="420" alt="Landing page mockup">
  <img src="docs/screenshots/dashboard.svg" width="420" alt="Dashboard mockup">
</p>
<p align="center">
  <img src="docs/screenshots/share.svg" width="420" alt="Share with QR code mockup">
</p>

> These are illustrative mockups, not real screen captures — they exist to give a quick sense of the layout.

## Features

- **Add to calendar** — one-click links for Google/Outlook/Office 365/Yahoo, plus `.ics` download, for both single events and whole calendars.
- **RSVP** — public RSVP form per event (yes/maybe/no + guest count + note); the organizer sees live tallies and responses. RSVP submissions are rate-limited to curb abuse.
- **Subscription calendars** — group multiple events into a calendar, let visitors subscribe by email or download a combined `.ics`. Subscriptions are rate-limited too.
- **Recurring events** — a recurrence builder produces a proper `RRULE`, carried into Google Calendar links and `.ics` files.
- **Share with QR code** — every event and calendar has a one-click share popover with a QR code and copyable URL, from the "My events"/"My calendars" lists.
- **Unguessable public URLs** — events and calendars are addressed by a random slug (not a sequential numeric ID), so nobody can enumerate or guess other people's content.
- **OIDC login** — sign in through any standards-compliant identity provider (Keycloak, Auth0, Okta, Entra ID, Authentik, ...). No built-in email/password login for regular users.
- **Engagement dashboard** — views, RSVP tallies, and subscriber counts for everything you own, with edit/delete.
- **Super admin area** — a separate password-based `/admin/login`, aggregate platform statistics, and the ability to suspend or delete users/events/calendars. Suspending a user or admin kills their existing session immediately, not just on their next login. Fully independent from the OIDC login used by regular users.

## Requirements

- Rust (stable) + Cargo
- Node.js + npm
- PostgreSQL
- The [Laravel for Rust CLI](https://laravel.com/rust/docs/installation) (`laravel`)

## Setup

1. **Clone and install dependencies**

   ```sh
   git clone https://github.com/dhinugraha/calendra.git
   cd calendra
   npm install
   cargo build
   ```

2. **Configure the environment**

   ```sh
   cp .env.example .env
   ```

   Edit `.env`:
   - `DATABASE_URL` — point it at your local PostgreSQL (e.g. `postgres://user@127.0.0.1/calendra`).
   - `APP_URL` / `SERVER_PORT` — defaults to `http://localhost:8010`.
   - `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `OIDC_AUTHORIZE_URL`, `OIDC_TOKEN_URL`, `OIDC_USERINFO_URL` — fill these in from your identity provider's `.well-known/openid-configuration` document. Register `APP_URL` + `/auth/oidc/callback` as an allowed callback URL on the provider's side. These are read at runtime, so changing them later never requires a rebuild — just restart the server.

3. **Create the database and run migrations**

   ```sh
   laravel migrate
   # or, for a fresh db with sample data:
   laravel migrate:fresh --seed
   ```

4. **Create a super admin account** (optional, for `/admin`)

   ```sh
   laravel admin:create --email you@example.com --password "a-strong-password" --name "Your Name"
   # or run with no flags for an interactive prompt
   ```

5. **Run the app**

   ```sh
   laravel dev
   ```

   This starts the Rust server, the queue worker, and Vite together with auto-reload, at `http://localhost:8010`.

### Trying it without a real identity provider

While `APP_ENV=local`, visiting `/dev/login` signs you in as a seeded test user without needing a working OIDC provider — handy for local development and end-to-end testing. It's guarded to never respond outside local environments; make sure it stays that way (or is removed) before deploying anywhere public.

## Testing

```sh
cargo test
```

Runs the full `cargo test` suite (events, calendars, admin, OIDC/social login, and the public welcome page) against isolated, per-test database copies. No external services or a real identity provider are needed — OIDC logins are simulated with `laravel::auth::social::fake`.

## Known limitations

- No live calendar sync (no webcal/CalDAV) — only `.ics` snapshots and manual subscriber storage (no outbound email yet).
- Outlook and Yahoo's web links don't carry recurrence rules.
- The recurrence builder doesn't support "Nth weekday of the month" (e.g. "second Monday") — only fixed `BYMONTHDAY` dates.
- The super admin area is intentionally minimal: aggregate stats plus suspend/delete, not a general admin panel.
- No self-service way yet for an RSVP submitter or subscriber to delete their own data, and no retention/expiry policy for old RSVPs or subscriptions.

## License

MIT, see [LICENSE.md](LICENSE.md).
