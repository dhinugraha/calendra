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

## Features

- **Add to calendar** — one-click links for Google/Outlook/Office 365/Yahoo/Apple Calendar, plus `.ics` download, for both single events and whole calendars.
- **RSVP** — public RSVP form per event (yes/maybe/no + guest count + note); the organizer sees live tallies and responses. RSVP submissions are rate-limited, and can optionally require a captcha (see "RSVP anti-bot" below).
- **Subscription calendars** — group multiple events into a calendar, let visitors subscribe by email or download a combined `.ics`. Subscriptions are rate-limited too.
- **Recurring events** — a recurrence builder produces a proper `RRULE`, carried into Google Calendar links and `.ics` files.
- **Share with QR code** — every event and calendar has a one-click share popover with a QR code and copyable URL, from the "My events"/"My calendars" lists.
- **Unguessable public URLs** — events and calendars are addressed by a random slug (not a sequential numeric ID), so nobody can enumerate or guess other people's content.
- **Add any `.ics` link, no account needed** — `calendra.example/?add=example.com/event.ics` fetches and parses that file entirely client-side and shows add-to-calendar buttons for it, no Calendra event/account/database row involved. Requires the file's host to allow cross-origin reads (`Access-Control-Allow-Origin`); hosts that don't send it can't be read this way, and the page says so instead of failing silently.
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

### Environment variables at a glance

`.env.example` is annotated section by section. The short version: only a handful of
variables actually affect Calendra —

- **Used by the app**: `APP_URL`, `DATABASE_URL`, `OIDC_*`, `CAPTCHA_*`, and in
  production `APP_KEY`/`APP_ENV`/`APP_DEBUG`.
- **Framework scaffold, not wired to anything**: `REDIS_*`/`REVERB_*` (no realtime
  feature), `SMS_*`/`TELNYX_*`/`SLACK_*`/`AWS_*`/`SQS_*` (no SMS, Slack, or S3 usage).
  Leave them blank — nothing reads them.
- **Present but half-used**: `MAIL_MAILER=log` is fine as-is; Calendra stores
  subscriber emails but doesn't send mail yet (see "Known limitations").

### RSVP anti-bot (optional)

RSVP submissions are always rate-limited (10/minute per IP). On top of that, you can require a
captcha before a submission is accepted, configured entirely through `.env` — no code changes:

```ini
# "off" (default), "turnstile" (Cloudflare), or "recaptcha" (Google)
CAPTCHA_DRIVER=off
CAPTCHA_SITE_KEY=
CAPTCHA_SECRET_KEY=
```

Pick a provider, register your domain there, and paste in the site/secret key pair:

- **Turnstile** (recommended — no cookie-based tracking, usually frictionless for real visitors): [Cloudflare dashboard → Turnstile](https://dash.cloudflare.com/?to=/:account/turnstile).
- **reCAPTCHA**: [Google reCAPTCHA admin console](https://www.google.com/recaptcha/admin) — when creating the site, the type **must** be **reCAPTCHA v2 "I'm not a robot" Checkbox**. Not v3, not v2 Invisible: those are score-based, have no visible widget, and need a different client-side API (`grecaptcha.execute()` instead of `grecaptcha.render()`) and a different server-side check (a `score` threshold instead of a plain `success` flag) that this integration doesn't implement. Using a v3/Invisible key here renders the checkbox widget but shows "**ERROR for site owner: Invalid key type**" inside it — if you see that, the site was registered as the wrong type; create a new one as v2 Checkbox instead.

With `CAPTCHA_DRIVER=off`, no widget is rendered and no token is required — this is the default so
local development and the test suite need no captcha account.

### Trying it without a real identity provider

While `APP_ENV=local`, visiting `/dev/login` signs you in as a seeded test user without needing a working OIDC provider — handy for local development and end-to-end testing. It's guarded to never respond outside local environments; make sure it stays that way (or is removed) before deploying anywhere public.

## Deployment

### Building for production

```sh
cargo build --release
npm run build
```

This compiles a single release binary at `target/release/calendra-rust` (migrations are compiled into it — no `database/migrations` folder needed on the server) and writes the frontend assets to `public/build/`.

### What has to sit next to the binary

The binary itself is self-contained, but it still reads a few directories *relative to where it's started*. Copy these onto the server, next to (in the same parent folder as) the binary:

```
calendra-rust          ← the release binary (target/release/calendra-rust)
public/                ← must contain build/, written by `npm run build`
resources/views/       ← app.html, the root HTML template Inertia renders into
storage/                ← logs, framework runtime files — must be writable
.env                   ← or equivalent host-provided environment variables
```

You do **not** need to ship: `src/`, `database/migrations/` (compiled into the binary), `tests/`, `node_modules/`, `.agents/`, `target/debug/`, or anything under `resources/js`/`resources/css` (already bundled into `public/build/` by `npm run build`).

Start the binary from that directory (the one containing `public/`, `resources/`, `storage/`) — or set `APP_BASE_PATH` if your process manager starts it from somewhere else.

> A server's local `storage/` is disposable — many hosts wipe it on every deploy. Nothing in this app relies on persisted local storage today (no file uploads), so that's fine as-is.

### Environment

At minimum, set in production:

```ini
APP_ENV=production
APP_DEBUG=false
APP_KEY=base64:...        # generate with: ./calendra-rust key:generate --show
APP_URL=https://your-domain.example
DATABASE_URL=postgres://user:pass@db-host/calendra
SERVER_HOST=0.0.0.0        # if the server must accept connections from outside the container
SERVER_PORT=8010
OIDC_CLIENT_ID=...
OIDC_CLIENT_SECRET=...
OIDC_AUTHORIZE_URL=...
OIDC_TOKEN_URL=...
OIDC_USERINFO_URL=...
```

Make sure `/dev/login` is unreachable in this environment — it already refuses to respond unless `APP_ENV=local`, so just confirm `APP_ENV` is actually `production`.

### Running it

```sh
./calendra-rust migrate --force   # run once per deploy, before serving traffic
./calendra-rust                   # starts the server
```

Run the binary under a process manager (systemd, your container platform, ...) so it restarts automatically, and run a queue worker (`./calendra-rust queue:work`) alongside it. To ship a new version, replace the binary (and `public/build/` if the frontend changed) and restart both processes.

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
