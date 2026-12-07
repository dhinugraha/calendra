# Calendra

Add-to-calendar / RSVP / subscription-calendar tool, dibangun sebagai **aplikasi Laravel for Rust** (Axum + Tokio, Inertia + React + TypeScript + Tailwind v4, PostgreSQL).

> Versi awal project ini dibangun sebagai Claude artifact (single `index.html`). Atas permintaan user, project dipindah total ke Laravel for Rust dengan server & database sendiri. File artifact lama disimpan di `legacy-artifact/` sebagai referensi saja — **tidak dipakai lagi**.

## Status

- Backend (migrations, models, policies, handlers, routes) dan frontend (semua halaman Inertia) sudah lengkap dan sudah diuji end-to-end dengan Playwright (lihat bagian "Yang sudah diuji").
- Database lokal: PostgreSQL, nama `calendra`, role `adhi` (tanpa password, default Homebrew Postgres di mesin ini).
- Login pakai **OIDC** generik (bukan Google/GitHub/Microsoft bawaan framework) — lihat bagian "Auth (OIDC)" di bawah untuk cara mengisi env-nya dengan IdP sungguhan.
- Ada route `/dev/login` (hanya aktif saat `APP_ENV=local`) yang langsung login sebagai `test@example.com` tanpa IdP — dipakai untuk development & E2E testing selama belum ada IdP OIDC sungguhan yang dikonfigurasi. **Jangan dibawa ke production** (sudah di-guard oleh `laravel::config().app.env.is_local()`, tapi tetap perhatikan kalau refactor `src/http/handlers/dev.rs` atau route-nya di `src/routes/web.rs`).

## Menjalankan

```sh
laravel dev            # server (cargo run) + queue worker + Vite, auto-reload
laravel migrate        # jalankan migration
laravel migrate:fresh --seed   # reset db + seed user/event/calendar contoh
```

App jalan di `http://localhost:8010` (bukan 8000 — lihat `.env`, `SERVER_PORT`/`APP_URL`; port 8000 di mesin ini dipakai project lain).

## Auth (OIDC)

Login **hanya** lewat OIDC — tidak ada form email/password, tidak ada Google/GitHub/Microsoft bawaan. Implementasi custom provider ada di `src/social.rs` (struct `Oidc`, implements `laravel::auth::social::Driver`), didaftarkan di `src/app.rs` lewat `app.social().extend("oidc", ...)`.

Konfigurasi endpoint IdP lewat env (lihat `src/config/services.rs`, struct `OidcConfig`):

```ini
OIDC_CLIENT_ID=
OIDC_CLIENT_SECRET=
OIDC_AUTHORIZE_URL=
OIDC_TOKEN_URL=
OIDC_USERINFO_URL=
```

Isi keempatnya dari dokumen `.well-known/openid-configuration` IdP (Keycloak, Authentik, Auth0, Okta, Entra ID, dll — apa saja yang standar OIDC). Daftarkan `APP_URL` + `/auth/oidc/callback` sebagai redirect URI di sisi IdP. Route login: `GET /auth/oidc/redirect` → `GET /auth/oidc/callback` (handler di `src/http/handlers/social.rs`).

User baru dibuat otomatis saat login pertama (match by `provider`+`provider_id`, fallback match by email terverifikasi) — lihat `find_or_create_user` di `social.rs`. Kolom `provider`/`provider_id` ada di tabel `users` (migration `0001_01_01_000000_create_users_table.rs`, sudah diedit dari default scaffold Laravel).

## Super admin

Jalur login terpisah dari OIDC: `/admin/login` (email + password, lewat `Auth::attempt`). User biasa login OIDC-only (`password: None`), jadi mereka tidak pernah bisa lolos login admin ini — satu `User` model/guard tetap dipakai (sesuai konvensi Laravel-for-Rust "satu guard per tipe user"), dibedakan lewat kolom `is_super_admin: bool` dan `suspended_at: Option<Timestamp>` (migration `2026_12_07_120000_add_admin_fields_to_users_table.rs`).

- Buat/promosikan akun admin lewat console command: `laravel admin:create --email you@example.com --password ... --name "..."` (atau jalankan tanpa flag untuk mode interaktif/prompt). Implementasi di `src/console/admin.rs`.
- Semua route `/admin/*` (kecuali `/admin/login`, `/admin/logout`) di-guard middleware `RequireSuperAdmin` (`src/http/middleware/require_super_admin.rs`) yang redirect ke `/admin/login` kalau user bukan super admin.
- Halaman: `GET /admin` (dashboard statistik agregat: total users/events/calendars/RSVPs/subscriptions, `src/http/handlers/admin/dashboard.rs`), `GET /admin/users`, `GET /admin/events`, `GET /admin/calendars` (listing read-only + aksi hapus, masing-masing di `src/http/handlers/admin/{users,events,calendars}.rs`).
- Aksi: `DELETE /admin/users/{user}`, `DELETE /admin/events/{event}`, `DELETE /admin/calendars/{calendar}` (hapus langsung, tanpa policy ownership karena admin), plus `POST`/`DELETE /admin/users/{user}/suspend` untuk suspend/unsuspend (`src/http/handlers/admin/users/suspensions.rs`). Admin tidak bisa suspend/hapus dirinya sendiri (dicek via `laravel::abort_if(admin.id == user.id, 403)`).
- Suspend diberlakukan juga di jalur login user biasa: OIDC callback (`social.rs`) dan `/dev/login` (`dev.rs`) menolak login kalau `suspended_at` terisi.
- Frontend: `resources/js/pages/Admin/**` + `resources/js/layouts/AdminLayout.tsx` (sidebar terpisah dari `AppLayout`, tidak ada link ke area admin dari sisi user biasa).
- Tidak ada fitur browsing umum di luar yang dibutuhkan delete/suspend (sesuai scope yang diminta) — bukan admin panel lengkap gaya Laravel Nova.

## Data model

| Tabel | Kolom penting | Catatan |
|---|---|---|
| `users` | `name, email, provider, provider_id, password(nullable)` | `password` nullable karena login OIDC-only; kolom tetap ada ikut konvensi `Authenticatable` |
| `events` | `user_id, title, start_at, end_at, timezone, color, all_day, collect_rsvp, rrule, views_count` | event milik user, publik di `/events/{id}` |
| `rsvps` | `event_id, name, email, status(yes/maybe/no), guests, note` | publik, bisa siapa saja isi kalau `collect_rsvp=true` |
| `calendars` | `user_id, name, description, color, views_count` | kalender berisi banyak `calendar_events` |
| `calendar_events` | `calendar_id, title, start_at, ..., rrule` | sama struktur dengan `events` tapi scoped ke calendar |
| `subscriptions` | `calendar_id, email` | email signup publik, unique per (calendar, email) |

Relasi & kebijakan ada langsung di file model (`src/models/*.rs`), ikut konvensi Laravel-for-Rust: model + policy + factory dalam satu file. Tally RSVP per status (`rsvps_yes_count`, dst.) dan jumlah subscriber/event per calendar dihitung lewat relasi `#[has_many(filter = ...)]` + `with_count` di handler dashboard/show — lihat `src/http/handlers/dashboard.rs` dan `src/http/handlers/events.rs`.

## Fitur (4 fitur sesuai permintaan awal, + tambahan)

1. **Add-to-calendar + download .ics** — link generator client-side (`resources/js/lib/calendar-links.ts`, port dari versi artifact lama) untuk Google/Outlook/Office 365/Yahoo, plus download `.ics` lewat `GET /events/{event}/ics` dan `GET /calendars/{calendar}/ics` (builder ICS di `src/actions/ics.rs`, pakai `laravel::http::Download`).
2. **RSVP** — form publik di `Events/Show.tsx`, submit ke `POST /events/{event}/rsvps` (nested resource `src/http/handlers/events/rsvps.rs`). Organizer (owner) lihat tally + daftar respons langsung di halaman event yang sama (dibedakan lewat shared prop `auth.user`).
3. **Subscription calendar** — `calendars` + `calendar_events` + `subscriptions`. Pengunjung submit email di halaman kalender publik (`POST /calendars/{calendar}/subscriptions`), bisa juga langsung download `.ics` gabungan. Tidak ada `webcal://` live (keterbatasan yang sama seperti versi artifact — tetap jujur ke user kalau ditanya).
4. **Recurring events (RRULE)** — `RecurrenceBuilder.tsx` (React) membangun string `RRULE` penuh, disimpan sebagai kolom `rrule` (text) di `events`/`calendar_events`, dipakai di link Google Calendar & file `.ics`. Outlook/Yahoo web link tetap tidak mendukung recurrence lewat URL (catatan ini ditampilkan di UI).
5. **Login OIDC** — lihat bagian "Auth (OIDC)" di atas.
6. **Dashboard engagement** — `GET /dashboard` (`src/http/handlers/dashboard.rs`, `resources/js/pages/Dashboard.tsx`): total views (`views_count`, increment tiap kali halaman publik dibuka), tally RSVP per status, jumlah event per calendar, jumlah subscriber. Edit/delete event & calendar ada di `Events/Index.tsx`, `Calendars/Index.tsx`, dan juga langsung dari `Events/Show.tsx`/`Calendars/Show.tsx` kalau viewer adalah owner.

## Routing

Resource routes standar (`resource!` macro) didefinisikan di `src/routes/web.rs`:

- `events` — index/create/store/edit/update/destroy perlu login (`Authenticate` middleware); `show` publik (`without_middleware_for::<Authenticate>([Action::Show])`).
- `events::rsvps` (nested, hanya `store`) — publik.
- `calendars` — sama pola dengan `events`.
- `calendars::events` (nested, CRUD `calendar_events`) — perlu login + ownership check lewat `CalendarPolicy`/`CalendarEventPolicy`.
- `calendars::subscriptions` (nested, hanya `store`) — publik.
- `GET /events/{event}/ics`, `GET /calendars/{calendar}/ics` — publik, di luar group auth.
- `GET /dashboard` — perlu login, halaman utama setelah login (`#[laravel::auth::page(home)]`).
- `GET /login`, `GET /auth/{provider}/redirect`, `GET /auth/{provider}/callback` — guest-only (`RedirectIfAuthenticated`).
- `/admin/*` — lihat bagian "Super admin" di atas; jalur login & guard terpisah total dari resource routes user biasa.

## Desain

Token warna & font didefinisikan di `resources/css/app.css` (`@theme`) — ink navy gelap (`--color-ink: #10172a`) + accent lime elektrik (`--color-accent: #9fe436`), font display `Unbounded`, font body `Work Sans`. Sama seperti versi artifact lama, belum ada dark mode di versi Laravel ini (bisa ditambahkan lewat `prefers-color-scheme` + Tailwind `dark:` kalau diminta).

## Yang sudah diuji (Playwright, 2026-12-07)

Login via `/dev/login` → dashboard (stats benar) → buat event baru (termasuk RRULE builder, weekly on Monday) → event tampil di `/events/{id}` dengan link Google/Outlook/Office365/Yahoo yang benar → submit RSVP publik → tally ter-update → download `.ics` (format valid) → kalender publik + subscribe email (flash message) → download `.ics` gabungan (RRULE ikut terbawa) → delete event (dashboard ter-update) → logout → route terproteksi (`/dashboard`, `/events/{id}/edit`) redirect ke `/login` saat belum login. Login OIDC redirect (`/auth/oidc/redirect`) juga diverifikasi menghasilkan 302 ke `OIDC_AUTHORIZE_URL` dengan `client_id`, `redirect_uri`, PKCE challenge, dan `state` yang benar (diuji dengan client_id/secret dummy, lalu dikembalikan kosong karena belum ada IdP sungguhan).

Super admin (Playwright, 2026-12-07): `laravel admin:create` lewat CLI args → login di `/admin/login` dengan password tadi → `/admin` nampilkan statistik agregat yang benar → `/admin/users` listing user + suspend `test@example.com` (status berubah, langsung dicek `/dev/login` ditolak 403 selama suspend) → unsuspend (status balik Active, `/dev/login` boleh lagi) → `/admin/events` & `/admin/calendars` listing dengan owner/counts yang benar → logout admin → akses `/admin` tanpa login redirect ke `/admin/login` → login `/admin/login` dengan akun OIDC-only (`test@example.com` + password asal) ditolak dengan pesan validasi, membuktikan jalur login admin benar-benar terpisah dari OIDC.

## Keterbatasan yang diketahui (jujur ke user, jangan dipoles)

- Bukan integrasi kalender live (no webcal/CalDAV) — hanya snapshot `.ics` + notifikasi email manual (belum ada pengiriman email beneran, baru penyimpanan subscriber).
- Outlook & Yahoo web link tidak membawa aturan recurring.
- Admin panel sengaja minimal: cuma statistik agregat + hapus/suspend (bukan browsing umum gaya Laravel Nova). Belum ada QR code, analytics pihak ketiga, white-label branding, Zapier/API.
- Builder recurrence belum punya opsi "hari ke-N dalam bulan" (misal "Senin kedua"), hanya `BYMONTHDAY` tanggal tetap.
- Belum ada test otomatis (`cargo test`) — baru diverifikasi manual lewat Playwright. Kalau menambah fitur baru, pertimbangkan nulis feature test (`#[laravel::test]`) mengikuti `testing-laravel-rust-apps` skill di `.agents/skills/`.
- `/dev/login` harus dihapus atau tetap di-guard ketat sebelum deploy ke environment publik manapun yang `APP_ENV`-nya bukan `local`.
