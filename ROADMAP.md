# PadalaPH roadmap

**What we are:** the place your QRs live. Everyone in the Philippines has GCash, Maya, bank, Wi-Fi and social QRs buried in their camera roll. PadalaPH puts them one tap away and behind one shareable link.

**North-star metric:** QRs shown or saved per week (owner taps in the wallet, plus visitor saves and enlarges).

**Funnel we watch in PostHog:** `claim_started` → `signed_up` → `page_claimed` → `qr_added` → `profile_viewed` (by others) → `qr_saved`.

---

## Shipped: v2 (Dec 2026)

- Repositioned for everyone, English copy, new 2027 design (Bricolage Grotesque + Geist, ink/sun/cobalt, dark mode)
- **Wallet**: all your QRs in a grid, tap for full-screen **Show mode** (swipe between QRs, screen stays awake)
- **Bulk add**: pick several screenshots at once; each is read and auto-labelled (GCash, Maya, GoTyme, SeaBank, BPI, BDO, UnionBank, ShopeePay, other QR Ph banks, Wi-Fi, Facebook, Instagram, TikTok, WhatsApp, Viber, Telegram, LINE, PayPal, websites)
- **Private QRs**: keep things like home Wi-Fi in your wallet only (enforced by database row-level security)
- **Direct QR links**: `padalaph.net/juan#3f2a91bc` opens that QR full screen
- **Installable app**: Add to Home Screen opens straight to your QRs; QR images cached for weak signal
- Save to Photos via the phone share sheet
- PostHog analytics, Sentry errors, Resend transactional email

## Next: v2.1 (next 2 weeks)

1. **Smart crop**: most uploads are full-phone screenshots (status bar, app chrome). Auto-crop cards to the QR plus name for a clean grid, keep the original for Show mode
2. **Printable counter stand**: one tap to download a print-ready A6 PDF of your page QR, styled like the acrylic "Scan to pay" stands every sari-sari store has
3. **Page stats for users**: "Your page was viewed 23 times, your GCash QR saved 6 times this week", the reason to keep coming back
4. **Drag to reorder** QRs and links (replacing the move buttons)
5. **Custom OG image per page**: link previews in Messenger and Viber show the person's name and QR count, not a generic card
6. **Google sign-in** so people can skip passwords (needs a Google OAuth client set up by the owner)

## Later: v3 bets

- **Amount requests**: "Send me ₱350" links that show the right QR with the amount and a note (for splitting bills, selling items); start display-only, no payment handling
- **Group pages**: a barkada or family page where several people's QRs live together (perfect for paluwagan and bill splitting)
- **Business pages**: store hours, a menu or catalog link, multiple staff QRs, a verified badge
- **NFC sticker / tap card**: sell a ₱99 sticker that opens your page when tapped
- **Themes**: a few curated looks per page (still fast, still readable)
- **Tagalog and Cebuano UI** toggle
- **Messenger / Viber bot**: send "QR" and get your page link back

## Guardrails

- We never touch money. We only show the QR images people upload.
- Public QRs are public: the product says so clearly when adding.
- Pages must load fast on 3G and old Androids: no frameworks, no heavy scripts, images cached.
