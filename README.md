# PadalaPH

All your QRs in one place: a wallet you open in one tap, plus a public page at `padalaph.net/<username>`. See ROADMAP.md.

Users sign up, claim a username, upload their GCash / Maya / bank QR Ph codes
(the dashboard reads each QR to check it works and pre-fills the provider and
account name), and add links. Visitors can scan, enlarge, or save each QR to
their phone, and share the page or its own QR code.

## Structure

| File | What it is |
| --- | --- |
| `index.html` | Landing page |
| `app.html` | Dashboard: sign up / sign in, claim username, manage QRs, links, profile |
| `u.html` | Public profile page, served for `/<username>` via `vercel.json` rewrite |
| `assets/common.js` | Supabase client + shared helpers (QR generate/read, QR Ph parsing, downloads) |
| `assets/config.js` | Supabase URL + publishable key |
| `assets/vendor/` | Bundled `@supabase/supabase-js` 2.120.0 (MIT), `jsqr` 1.4.0 (Apache-2.0), `qrcode-generator` 2.0.4 (MIT) |

Plain static HTML/JS, no build step. Vercel deploys it as-is.

## Backend (Supabase project `padalaph`, ref `hgjesupnhbwdqqbmqdoe`)

- `profiles` (id = auth user, unique `username`), `links`, `qr_codes`, `reserved_usernames`
- Row-level security: anyone can read; only the owner can write their rows
- Storage bucket `qr-images` (public read, 2 MB limit, png/jpeg/webp); users can only write under `<their uid>/`

### Required one-time auth settings (Supabase dashboard → Authentication → URL Configuration)

- **Site URL:** `https://padalaph.net`
- **Redirect URLs:** `https://padalaph.net/**`, `https://*.vercel.app/**`

Without these, sign-up confirmation and password-reset emails link to `localhost`.
Supabase's built-in email sender is rate-limited; add custom SMTP
(Authentication → Emails → SMTP) before real traffic.
