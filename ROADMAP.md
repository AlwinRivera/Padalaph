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

## Shipped: v2.1 (Dec 2026)

- **Smart crop**: cards and Show mode use a tidy square around the QR; the original screenshot is kept for saving
- **Link previews**: padalaph.net/<name> links show the person's name and QR types in Messenger, Viber and Facebook (server-rendered by `api/page.js`); pages also load faster with inlined data
- **Page stats**: weekly visits, QR opens and saves in the wallet, plus per-QR use counts
- **Printable "Scan to pay" sign** (A6) from any QR or from the page QR

## Next: v2.2

1. **Onboarding nudge**: after the first QR, prompt to share the link (WhatsApp/Messenger/Viber share targets) and to add to home screen
2. **Per-person share images**: generate an OG image with the person's name and their actual QR types (needs an image function)
3. **Drag to reorder** QRs and links (replacing the move buttons)
4. **Google sign-in** so people can skip passwords (needs a Google OAuth client set up by the owner)
5. **Weekly email digest** via Resend: "Your page had 23 visits this week" (opt-in)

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
