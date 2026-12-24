// Serves padalaph.net/<username>: the static profile page with real link-preview tags
// (Messenger, Viber and Facebook don't run JavaScript) and the page data inlined so it
// renders without a second round trip. On any failure it serves the plain page.
const fs = require('fs');
const path = require('path');

const SUPABASE_URL = 'https://hgjesupnhbwdqqbmqdoe.supabase.co';
const SUPABASE_KEY = 'sb_publishable_lL71cC9BT0YtxpEWC55lpA_MeicB_fi'; // public, row-level security applies
const SITE = 'https://padalaph.net';
const NAMES = { gcash: 'GCash', maya: 'Maya', gotyme: 'GoTyme', seabank: 'SeaBank', shopeepay: 'ShopeePay', bpi: 'BPI', bdo: 'BDO', unionbank: 'UnionBank', bank: 'bank', paypal: 'PayPal', facebook: 'Facebook', messenger: 'Messenger', instagram: 'Instagram', tiktok: 'TikTok', whatsapp: 'WhatsApp', viber: 'Viber', telegram: 'Telegram', line: 'LINE', wifi: 'Wi-Fi', website: 'website', other: 'QR' };

let TEMPLATE = null;
function template() {
  if (!TEMPLATE) TEMPLATE = fs.readFileSync(path.join(process.cwd(), 'u.html'), 'utf8');
  return TEMPLATE;
}
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// JSON that is safe to place inside <script>
const safeJson = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

async function rest(query, signal) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${query}`, { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }, signal });
  if (!r.ok) throw new Error('supabase ' + r.status);
  return r.json();
}

function listNames(qrs) {
  const seen = [];
  for (const q of qrs) { const n = NAMES[q.provider] || 'QR'; if (!seen.includes(n)) seen.push(n); }
  if (!seen.length) return '';
  if (seen.length === 1) return seen[0];
  return seen.slice(0, -1).slice(0, 3).join(', ') + (seen.length > 4 ? ' and more' : ' and ' + seen[seen.length - 1]);
}

module.exports = async (req, res) => {
  let html;
  try { html = template(); } catch (e) { res.statusCode = 500; return res.end('Page unavailable'); }
  const username = String((req.query && req.query.u) || '').toLowerCase();
  // Amount request: /juan?amount=350&for=Noche+Buena
  const amtRaw = String((req.query && req.query.amount) || '').replace(/,/g, '');
  const amount = /^\d{1,7}(\.\d{1,2})?$/.test(amtRaw) && Number(amtRaw) > 0 ? Number(amtRaw) : null;
  const forNote = amount ? String((req.query && req.query.for) || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 60) : '';
  const peso = amount ? '\u20B1' + amount.toLocaleString('en-PH', { minimumFractionDigits: amount % 1 ? 2 : 0, maximumFractionDigits: 2 }) : '';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  if (!/^[a-z0-9_]{3,30}$/.test(username)) { res.statusCode = 404; return res.end(html); }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5000);
  try {
    const profiles = await rest(`profiles?username=eq.${username}&select=id,username,display_name,bio,avatar_path`, ctrl.signal);
    const profile = profiles[0];
    if (!profile) {
      // A renamed page keeps working: old names are retired and point at the owner's current name.
      const hist = await rest(`username_history?username=eq.${username}&select=user_id`, ctrl.signal);
      if (hist[0] && hist[0].user_id) {
        const now = await rest(`profiles?id=eq.${hist[0].user_id}&select=username`, ctrl.signal);
        if (now[0] && now[0].username && now[0].username !== username) {
          clearTimeout(timer);
          res.statusCode = 301;
          res.setHeader('Location', `/${now[0].username}`);
          res.setHeader('Cache-Control', 'public, s-maxage=300');
          return res.end();
        }
      }
      clearTimeout(timer);
      res.statusCode = 404;
      res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
      return res.end(html.replace('<title>PadalaPH</title>', '<title>Page not found — PadalaPH</title>'));
    }
    const [qrs, links] = await Promise.all([
      rest(`qr_codes?user_id=eq.${profile.id}&is_public=eq.true&select=id,user_id,label,provider,account_name,account_number,image_path,card_path,is_public,position,created_at${amount ? ',payload' : ''}&order=position,created_at`, ctrl.signal),
      rest(`links?user_id=eq.${profile.id}&select=id,title,url,position,created_at&order=position,created_at`, ctrl.signal)
    ]);
    clearTimeout(timer);

    const name = profile.display_name || '@' + profile.username;
    const kinds = listNames(qrs);
    const title = amount ? `${name.split(' ')[0]} is asking for ${peso}${forNote ? ' \u00B7 ' + forNote : ''}` : `${name} — PadalaPH`;
    const desc = qrs.length
      ? `Scan or save ${name.split(' ')[0]}'s ${kinds} QR${qrs.length > 1 ? 's' : ''}. ${profile.bio ? profile.bio.slice(0, 120) : ''}`.trim()
      : (profile.bio || `${name}'s links on PadalaPH.`);
    const url = `${SITE}/${profile.username}`;
    const descOut = amount ? `Tap to pay with GCash, Maya or your bank. ${peso} is already filled in.` : null;
    const image = `${SITE}/assets/og.png`;

    const head = [
      `<title>${esc(title)}</title>`,
      `<meta name="description" content="${esc(descOut || desc)}" />`,
      `<link rel="canonical" href="${esc(url)}" />`,
      `<meta property="og:title" content="${esc(title)}" />`,
      `<meta property="og:description" content="${esc(descOut || desc)}" />`,
      `<meta property="og:type" content="profile" />`,
      `<meta property="og:url" content="${esc(url)}" />`,
      `<meta property="og:image" content="${esc(image)}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta property="og:site_name" content="PadalaPH" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<script>window.__PAGE__=${safeJson({ profile, qrs, links, request: amount ? { amount, note: forNote } : null })};</script>`
    ].join('\n');

    html = html
      .replace(/<title>[^<]*<\/title>\n?/, '')
      .replace(/<meta name="description"[^>]*>\n?/, '')
      .replace(/<meta property="og:[^"]+"[^>]*>\n?/g, '')
      .replace('<meta name="theme-color"', () => head + '\n<meta name="theme-color"');

    res.statusCode = 200;
    res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=120');
    return res.end(html);
  } catch (e) {
    clearTimeout(timer);
    res.statusCode = 200;
    res.setHeader('Cache-Control', 'no-store');
    return res.end(html);
  }
};
