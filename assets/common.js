/* PadalaPH shared helpers. Load after vendor/supabase.js, vendor/qrcode.js, config.js, telemetry.js */
(function () {
  const cfg = window.PADALA_CONFIG;
  const sb = window.supabase.createClient(cfg.url, cfg.key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  const BUCKET = 'qr-images';

  // name, brand color, group. Order here is the order in pickers.
  const PROVIDERS = {
    gcash:     { name: 'GCash',      color: '#0A6CFF', group: 'Payments' },
    maya:      { name: 'Maya',       color: '#00A859', group: 'Payments' },
    gotyme:    { name: 'GoTyme',     color: '#00A39A', group: 'Payments' },
    seabank:   { name: 'SeaBank',    color: '#F37021', group: 'Payments' },
    maribank:  { name: 'MariBank',   color: '#EE5A24', group: 'Payments' },
    shopeepay: { name: 'ShopeePay',  color: '#EE4D2D', group: 'Payments' },
    tonik:     { name: 'Tonik',      color: '#7B3FE4', group: 'Payments' },
    cimb:      { name: 'CIMB',       color: '#EC1C24', group: 'Payments' },
    uniondigital: { name: 'UnionDigital', color: '#FF8200', group: 'Payments' },
    grabpay:   { name: 'GrabPay',    color: '#00B14F', group: 'Payments' },
    coinsph:   { name: 'Coins.ph',   color: '#1C5DF6', group: 'Payments' },
    bpi:       { name: 'BPI',        color: '#B11116', group: 'Payments' },
    bdo:       { name: 'BDO',        color: '#0033A0', group: 'Payments' },
    unionbank: { name: 'UnionBank',  color: '#E46C0A', group: 'Payments' },
    metrobank: { name: 'Metrobank',  color: '#1C3F94', group: 'Payments' },
    landbank:  { name: 'Landbank',   color: '#00733D', group: 'Payments' },
    pnb:       { name: 'PNB',        color: '#0B3D91', group: 'Payments' },
    securitybank: { name: 'Security Bank', color: '#0067B1', group: 'Payments' },
    rcbc:      { name: 'RCBC',       color: '#0055A5', group: 'Payments' },
    chinabank: { name: 'Chinabank',  color: '#C8102E', group: 'Payments' },
    eastwest:  { name: 'EastWest',   color: '#6B2C91', group: 'Payments' },
    psbank:    { name: 'PSBank',     color: '#00508F', group: 'Payments' },
    aub:       { name: 'AUB',        color: '#003A70', group: 'Payments' },
    bank:      { name: 'Bank / QR Ph', color: '#334155', group: 'Payments' },
    paypal:    { name: 'PayPal',     color: '#003087', group: 'Payments' },
    facebook:  { name: 'Facebook',   color: '#1877F2', group: 'Socials' },
    messenger: { name: 'Messenger',  color: '#0084FF', group: 'Socials' },
    instagram: { name: 'Instagram',  color: '#D62976', group: 'Socials' },
    tiktok:    { name: 'TikTok',     color: '#111111', group: 'Socials' },
    whatsapp:  { name: 'WhatsApp',   color: '#1DA851', group: 'Socials' },
    viber:     { name: 'Viber',      color: '#7360F2', group: 'Socials' },
    telegram:  { name: 'Telegram',   color: '#229ED9', group: 'Socials' },
    line:      { name: 'LINE',       color: '#06A94D', group: 'Socials' },
    wifi:      { name: 'Wi-Fi',      color: '#15172A', group: 'Other' },
    website:   { name: 'Website',    color: '#2B44FF', group: 'Other' },
    other:     { name: 'Other',      color: '#6B7280', group: 'Other' }
  };
  const prov = (k) => PROVIDERS[k] || PROVIDERS.other;

  function providerOptions(selected) {
    const groups = {};
    for (const [k, v] of Object.entries(PROVIDERS)) (groups[v.group] ||= []).push([k, v]);
    return Object.entries(groups).map(([g, items]) =>
      `<optgroup label="${g}">${items.map(([k, v]) => `<option value="${k}"${k === selected ? ' selected' : ''}>${esc(v.name)}</option>`).join('')}</optgroup>`
    ).join('');
  }

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  const cardUrl = (q) => publicUrl(q.card_path || q.image_path);
  const publicUrl = (path) => path ? sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl : '';
  const pageUrl = (username) => location.origin + '/' + username;
  const qrUrl = (username, id) => pageUrl(username) + '#' + String(id).slice(0, 8);
  function initials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }
  const safeHref = (url) => /^https?:\/\//i.test(url || '') ? url : '#';

  const ICONS = {
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 005.66 0l3-3a4 4 0 00-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 00-5.66 0l-3 3a4 4 0 005.66 5.66l1-1"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>'
  };

  // ---------- toast ----------
  let toastTimer;
  function toast(text) {
    let el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = text;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('on'), 2400);
  }

  // ---------- QR generation ----------
  function qrCanvas(text, px = 640, dark = '#15172A') {
    const qr = window.qrcode(0, 'M');
    qr.addData(text); qr.make();
    const n = qr.getModuleCount(), margin = 3, total = n + margin * 2;
    const cell = Math.max(1, Math.floor(px / total)), size = cell * total;
    const c = document.createElement('canvas'); c.width = c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size); ctx.fillStyle = dark;
    for (let r = 0; r < n; r++) for (let col = 0; col < n; col++)
      if (qr.isDark(r, col)) ctx.fillRect((col + margin) * cell, (r + margin) * cell, cell, cell);
    return c;
  }

  // ---------- QR reading ----------
  function loadImage(src) {
    return new Promise((res, rej) => { const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => res(img); img.onerror = rej; img.src = src; });
  }
  // Find a QR in an image. Returns { data, box } with box in the image's natural pixels, or null.
  async function scanQr(img) {
    if (!window.jsQR) return null;
    for (const max of [1400, 900, 600]) {
      const scale = Math.min(3, max / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale)), h = Math.max(1, Math.round(img.naturalHeight * scale));
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
      const out = window.jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'attemptBoth' });
      if (out && out.data) {
        const L = out.location, pts = [L.topLeftCorner, L.topRightCorner, L.bottomLeftCorner, L.bottomRightCorner];
        const xs = pts.map(p => p.x / scale), ys = pts.map(p => p.y / scale);
        const x = Math.min(...xs), y = Math.min(...ys);
        return { data: out.data, box: { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y } };
      }
    }
    return null;
  }
  async function decodeQrFromImage(img) { const r = await scanQr(img); return r ? r.data : null; }

  // Square, white card around the QR so the grid stays tidy and the code is big in Show mode.
  // Skips the crop when the QR already fills most of the image.
  async function cropCard(img, box, px = 720) {
    if (!box) return null;
    const W = img.naturalWidth, H = img.naturalHeight;
    const side0 = Math.max(box.w, box.h);
    if (side0 / Math.min(W, H) > 0.8 && Math.abs(W - H) / Math.max(W, H) < 0.15) return null;
    const side = Math.min(Math.max(W, H), side0 * 1.32);
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
    const sx = cx - side / 2, sy = cy - side / 2;
    const c = document.createElement('canvas'); c.width = c.height = px;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, px, px);
    ctx.imageSmoothingEnabled = side < px ? false : true;
    const k = px / side;
    ctx.drawImage(img, sx, sy, side, side, 0, 0, px, px);
    // anything outside the source stays white (drawImage clips), fine for QR quiet zones
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    return blob ? { blob, ext: 'png' } : null;
  }
  function parseEmv(payload) {
    if (!payload || !/^000201/.test(payload)) return null;
    const out = {}; let i = 0;
    while (i + 4 <= payload.length) {
      const tag = payload.substr(i, 2), len = parseInt(payload.substr(i + 2, 2), 10);
      if (isNaN(len)) break;
      out[tag] = payload.substr(i + 4, len); i += 4 + len;
    }
    return out;
  }
  // The number a payer can type instead of scanning, read from a QR Ph payload.
  // Banks put the account number in sub-tag 04; Maya and some banks add a mobile number (63..., or sub-tag 05).
  // GCash and ShopeePay put an internal token there, so they return null and the owner types their number.
  const fmtNumber = (d) => (/^09\d{9}$/.test(d) ? d.replace(/^(\d{4})(\d{3})(\d{4})$/, '$1 $2 $3') : d.replace(/(\d{4})(?=\d)/g, '$1 '));
  function extractAccount(payload) {
    const emv = parseEmv(payload); if (!emv) return null;
    for (let t = 26; t <= 51; t++) {
      const v = emv[String(t)]; if (!v || !/com\.p2pqrpay/i.test(v)) continue;
      const body = {}; let i = 0;
      while (i + 4 <= v.length) { const tg = v.substr(i, 2), ln = parseInt(v.substr(i + 2, 2), 10); if (isNaN(ln)) break; body[tg] = v.substr(i + 4, ln); i += 4 + ln; }
      const acq = (body['01'] || '').toUpperCase();
      if (acq.startsWith('GXCH') || acq.startsWith('SHPH')) return null; // e-wallet tokens, not numbers a payer can type
      let d = (body['04'] || '').trim();
      if (/^63\d{10}$/.test(d)) return { number: fmtNumber('0' + d.slice(2)), kind: 'mobile' };
      if (/^\d{6,20}$/.test(d)) {
        if (acq.startsWith('BOPI')) d = d.replace(/^0+(?=\d{10}$)/, '').replace(/^0{4}/, '');
        return { number: fmtNumber(d), kind: 'account' };
      }
      const m = (body['05'] || '').replace(/[^0-9]/g, '');
      if (/^63\d{10}$/.test(m)) return { number: fmtNumber('0' + m.slice(2)), kind: 'mobile' };
      return null;
    }
    return null;
  }
  const cleanNumber = (s) => { const d = String(s || '').replace(/[^0-9]/g, ''); return d.length >= 4 && d.length <= 20 ? fmtNumber(d) : null; };
  const maskNumber = (s) => { const d = String(s || '').replace(/\D/g, ''); return d ? '•••• ' + d.slice(-4) : ''; };

  // ---------- amount requests ----------
  // QR Ph checksum (CRC-16/CCITT-FALSE), matches the 4 characters after "6304".
  function crc16(str) {
    let crc = 0xFFFF;
    for (let i = 0; i < str.length; i++) {
      crc ^= str.charCodeAt(i) << 8;
      for (let b = 0; b < 8; b++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }
  function tlvList(payload) {
    const out = []; let i = 0;
    while (i + 4 <= payload.length) { const tag = payload.substr(i, 2), len = parseInt(payload.substr(i + 2, 2), 10); if (isNaN(len)) return null; out.push([tag, payload.substr(i + 4, len)]); i += 4 + len; }
    return i === payload.length ? out : null;
  }
  // Same QR with the amount filled in (tag 54), marked dynamic (01=12), checksum redone. null if it isn't a valid QR Ph.
  function withAmount(payload, amount) {
    if (!/^000201/.test(payload || '')) return null;
    const list = tlvList(payload); if (!list) return null;
    const last = list[list.length - 1];
    if (!last || last[0] !== '63' || crc16(payload.slice(0, -4)) !== payload.slice(-4).toUpperCase()) return null; // only touch QRs we read cleanly
    const amt = Number(amount); if (!(amt > 0) || amt > 1e7) return null;
    const rows = list.filter(([t]) => t !== '63' && t !== '54').map(([t, v]) => (t === '01' ? ['01', '12'] : [t, v]));
    if (!rows.some(([t]) => t === '01')) rows.splice(1, 0, ['01', '12']);
    let at = rows.findIndex(([t]) => t === '53'); at = at >= 0 ? at + 1 : rows.findIndex(([t]) => +t > 54); if (at < 0) at = rows.length;
    rows.splice(at, 0, ['54', (Math.round(amt * 100) / 100).toFixed(2)]);
    const body = rows.map(([t, v]) => t + String(v.length).padStart(2, '0') + v).join('') + '6304';
    return body + crc16(body);
  }
  const peso = (n) => '\u20B1' + Number(n).toLocaleString('en-PH', { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 });

  // Guess provider, label and account name from a decoded QR payload.
  function guessFromPayload(payload) {
    const res = { provider: null, accountName: null, label: null, isQrPh: false, hidden: false };
    if (!payload) return res;
    const up = payload.toUpperCase();
    const emv = parseEmv(payload);
    if (emv) {
      res.isQrPh = true;
      // Acquirer codes found inside QR Ph payloads (mostly the bank's SWIFT/BIC).
      const banks = [['GXCHPH', 'gcash'], ['PAPHPH', 'maya'], ['GOTYPH', 'gotyme'], ['SEABPH', 'seabank'], ['LAUIPH', 'maribank'],
        ['BOPIPH', 'bpi'], ['BNORPH', 'bdo'], ['UBPHPH', 'unionbank'], ['MBTCPH', 'metrobank'], ['TLBPPH', 'landbank'], ['PNBMPH', 'pnb'],
        ['SETCPH', 'securitybank'], ['RCBCPH', 'rcbc'], ['CHBKPH', 'chinabank'], ['EWBCPH', 'eastwest'], ['PHSBPH', 'psbank'], ['SHOPEE', 'shopeepay'], ['SHPHPH', 'shopeepay'],
        ['TDBIPH', 'tonik'], ['TODGPH', 'tonik'], ['CIPHPH', 'cimb'], ['UNODPH', 'uniondigital'], ['AUBKPH', 'aub']];
      res.provider = (banks.find(([code]) => up.includes(code)) || [null, 'bank'])[1];
      if (emv['59']) res.accountName = emv['59'].trim();
      res.label = prov(res.provider).name;
      return res;
    }
    if (up.startsWith('WIFI:')) {
      const ssid = (payload.match(/S:((?:\\.|[^;])*)/) || [])[1];
      res.provider = 'wifi'; res.hidden = true;
      res.label = ssid ? 'Wi-Fi: ' + ssid.replace(/\\(.)/g, '$1') : 'Wi-Fi';
      return res;
    }
    let host = '';
    try { host = new URL(payload).hostname.replace(/^www\./, '').toLowerCase(); } catch { }
    if (host) {
      const map = [[/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, 'facebook'], [/(^|\.)(m\.me|messenger\.com)$/, 'messenger'], [/(^|\.)instagram\.com$/, 'instagram'],
        [/(^|\.)tiktok\.com$/, 'tiktok'], [/(^|\.)(wa\.me|whatsapp\.com)$/, 'whatsapp'], [/(^|\.)(viber\.com|vb\.me)$/, 'viber'], [/(^|\.)(t\.me|telegram\.me)$/, 'telegram'],
        [/(^|\.)line\.me$/, 'line'], [/(^|\.)paypal\.(me|com)$/, 'paypal']];
      res.provider = (map.find(([re]) => re.test(host)) || [null, 'website'])[1];
      res.label = res.provider === 'website' ? host : prov(res.provider).name;
      return res;
    }
    return res;
  }

  async function prepareImage(file, maxSide = 1200, preferPng = true) {
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImage(url);
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
      const toBlob = (type, q) => new Promise(r => c.toBlob(r, type, q));
      let blob = preferPng ? await toBlob('image/png') : null, ext = 'png';
      if (!blob || blob.size > 1.5 * 1024 * 1024) { blob = await toBlob('image/jpeg', 0.9); ext = 'jpg'; }
      return { blob, ext, img };
    } finally { URL.revokeObjectURL(url); }
  }

  // ---------- save / share ----------
  async function downloadUrl(url, filename) {
    try { const blob = await (await fetch(url)).blob(); await saveBlob(blob, filename); }
    catch { window.open(url, '_blank', 'noopener'); }
  }
  // On phones, the share sheet's "Save image" puts it straight into Photos.
  async function saveBlob(blob, filename) {
    const file = new File([blob], filename, { type: blob.type || 'image/png' });
    if (navigator.canShare && /Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  async function copyText(text, msg = 'Link copied') {
    try { await navigator.clipboard.writeText(text); toast(msg); } catch { prompt('Copy this link:', text); }
  }
  async function shareLink(url, title, text) {
    if (navigator.share) { try { await navigator.share(text ? { title, text, url } : { title, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    copyText(text ? `${text} ${url}` : url);
  }
  // Pamasko season (Dec 1 to Jan 6, Manila time): the owner's share message gets a holiday line.
  function isPamasko(d = new Date()) {
    const m = new Date(d.getTime() + (8 * 60 + d.getTimezoneOffset()) * 60000);
    return m.getMonth() === 11 || (m.getMonth() === 0 && m.getDate() <= 6);
  }
  const ownShareText = () => isPamasko()
    ? 'Pamasko? All my GCash, Maya and bank QRs are in one link:'
    : 'All my GCash, Maya and bank QRs in one link:';
  const slugify = (s) => String(s || 'qr').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'qr';

  // ---------- sheet ----------
  function openSheet(title, bodyHtml) {
    const wrap = document.createElement('div');
    wrap.className = 'sheet-wrap';
    wrap.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="sheet-head"><h3>${esc(title)}</h3><button class="icon-btn" data-close aria-label="Close">${ICONS.close}</button></div>
      <div class="sheet-body">${bodyHtml}</div></div>`;
    const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    wrap.addEventListener('click', e => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(wrap);
    const first = wrap.querySelector('input, select, textarea, button:not([data-close])');
    if (first && matchMedia('(pointer:fine)').matches) first.focus();
    return { el: wrap.querySelector('.sheet'), close };
  }

  // ---------- show mode ----------
  // items: [{ id, label, provider, account_name, image_path }]
  // opts: { start, owner, onSave(item), onShare(item) }
  async function showMode(items, opts = {}) {
    if (!items.length) return;
    let wake = null;
    try { if ('wakeLock' in navigator) wake = await navigator.wakeLock.request('screen'); } catch { }
    const el = document.createElement('div');
    el.className = 'show';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'QR codes');
    el.innerHTML = `
      <div class="show-top">
        <button class="icon-btn" data-a="close" aria-label="Close">${ICONS.close}</button>
        <span class="count" aria-live="polite"></span>
        <button class="icon-btn" data-a="share" aria-label="Share this QR">${ICONS.share}</button>
      </div>
      <div class="show-track">${items.map(q => `
        <section class="show-slide" aria-label="${esc(q.label)}">
          <span class="chip" style="--pc:${prov(q.provider).color}">${esc(prov(q.provider).name)}</span>
          <h2>${esc(q.label)}</h2>
          ${q.account_name ? `<p class="acct">${esc(q.account_name)}</p>` : ''}
          ${q.amountLabel ? `<p class="amt">${esc(q.amountLabel)} filled in</p>` : ''}
          <img crossorigin="anonymous" src="${esc(q.imgSrc || cardUrl(q))}" alt="QR code for ${esc(q.label)}">
        </section>`).join('')}
      </div>
      ${items.length > 1 ? `<div class="dots">${items.map(() => '<i></i>').join('')}</div>` : ''}
      <div class="show-bottom">
        <button class="btn quiet" data-a="copyno" hidden></button>
        <button class="btn quiet" data-a="save">${ICONS.download} Save to photos</button>
        ${opts.onSign ? `<button class="btn quiet" data-a="sign">Print sign</button>` : ''}
      </div>`;
    document.body.appendChild(el);
    document.documentElement.style.overflow = 'hidden';
    const track = el.querySelector('.show-track');
    const dots = [...el.querySelectorAll('.dots i')];
    const count = el.querySelector('.count');
    let idx = 0;
    const paint = () => {
      dots.forEach((d, i) => d.classList.toggle('on', i === idx));
      count.textContent = items.length > 1 ? `${idx + 1} of ${items.length}` : '';
      const cn = el.querySelector('[data-a=copyno]'), num = items[idx] && items[idx].account_number;
      cn.hidden = !num; if (num) { cn.textContent = `Copy number ${maskNumber(num)}`; cn.setAttribute('aria-label', `Copy ${items[idx].label} number`); }
      if (opts.onView && items[idx]) opts.onView(items[idx], idx);
    };
    const go = (i, smooth = true) => { idx = Math.max(0, Math.min(items.length - 1, i)); track.scrollTo({ left: idx * track.clientWidth, behavior: smooth ? 'smooth' : 'auto' }); paint(); };
    requestAnimationFrame(() => go(opts.start || 0, false));
    let t; track.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => {
      // The viewer may have closed (width 0) or the browser may report a fractional scroll; ignore anything out of range.
      if (!el.isConnected || !track.clientWidth) return;
      const i = Math.max(0, Math.min(items.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
      if (i !== idx) { idx = i; paint(); }
    }, 60); });
    const close = () => {
      clearTimeout(t);
      el.remove(); document.documentElement.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      try { wake && wake.release(); } catch { }
      if (opts.onClose) opts.onClose();
    };
    const onKey = (e) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(idx + 1); if (e.key === 'ArrowLeft') go(idx - 1); };
    document.addEventListener('keydown', onKey);
    el.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      const q = items[idx];
      if (a.dataset.a === 'close') close();
      else if (a.dataset.a === 'save') {
        opts.onSave && opts.onSave(q);
        if (q.imgSrc) fetch(q.imgSrc).then(r => r.blob()).then(b => saveBlob(b, `${slugify(q.label)}-${slugify(q.amountLabel || 'amount')}.png`));
        else downloadUrl(publicUrl(q.image_path), `${slugify(q.label)}.${(q.image_path.split('.').pop() || 'png')}`);
      }
      else if (a.dataset.a === 'share') { opts.onShare ? opts.onShare(q) : null; }
      else if (a.dataset.a === 'sign' && opts.onSign) opts.onSign(q);
      else if (a.dataset.a === 'copyno' && q.account_number) {
        copyText(q.account_number.replace(/\s/g, ''), 'Number copied. Paste it in your bank or e-wallet app.');
        a.textContent = q.account_number; opts.onCopy && opts.onCopy(q);
      }
    });
    el.querySelector('[data-a=close]').focus();
    return { close };
  }

  // Print-ready A6 counter sign (1240x1748 px, 300 dpi).
  // source: an <img> or <canvas> holding the QR. Returns a PNG blob.
  async function makeSign({ headline, name, detail, source, color = '#15172A', handle }) {
    try { await Promise.all([document.fonts.load('800 120px "Bricolage Grotesque"'), document.fonts.load('600 40px Geist')]); } catch { }
    const W = 1240, H = 1748, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    const display = '"Bricolage Grotesque", Geist, system-ui, sans-serif', body = 'Geist, system-ui, sans-serif';
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    // colored header
    x.fillStyle = color; x.fillRect(0, 0, W, 300);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const fit = (text, font, size, maxW) => { let s2 = size; do { x.font = `${font.replace('{s}', s2)}`; s2 -= 4; } while (x.measureText(text).width > maxW && s2 > 30); };
    fit(headline, `800 {s}px ${display}`, 150, W - 140); x.fillText(headline, W / 2, 158);
    // name
    x.fillStyle = '#15172A';
    fit(name, `800 {s}px ${display}`, 86, W - 160); x.fillText(name, W / 2, 400);
    if (detail) { x.fillStyle = '#4A4D63'; fit(detail, `600 {s}px ${body}`, 46, W - 200); x.fillText(detail, W / 2, 476); }
    // QR
    const q = 960, qx = (W - q) / 2, qy = 540;
    x.fillStyle = '#fff'; x.strokeStyle = '#E3E4EC'; x.lineWidth = 6;
    x.beginPath(); x.roundRect ? x.roundRect(qx - 20, qy - 20, q + 40, q + 40, 40) : x.rect(qx - 20, qy - 20, q + 40, q + 40); x.fill(); x.stroke();
    x.imageSmoothingEnabled = false;
    const sw = source.naturalWidth || source.width, sh = source.naturalHeight || source.height;
    const k = Math.min(q / sw, q / sh), dw = sw * k, dh = sh * k;
    x.drawImage(source, qx + (q - dw) / 2, qy + (q - dh) / 2, dw, dh);
    // footer
    x.fillStyle = '#15172A'; x.font = `600 44px ${body}`;
    x.fillText(handle ? `All my QRs: padalaph.net/${handle}` : 'padalaph.net', W / 2, 1600);
    x.fillStyle = '#7C7F95'; x.font = `500 32px ${body}`;
    x.fillText('Made with PadalaPH', W / 2, 1666);
    return await new Promise(r => c.toBlob(r, 'image/png'));
  }

  // Sheet with a generated QR for a page URL
  function showPageQr(username, displayName) {
    const url = pageUrl(username);
    const canvas = qrCanvas(url, 720);
    canvas.style.width = '100%'; canvas.style.height = 'auto'; canvas.style.borderRadius = '16px';
    const s = openSheet('Your page QR', `
      <p style="color:var(--ink-2);margin:-8px 0 14px">Print it, post it, or put it on your counter. It always opens ${esc(url.replace(/^https?:\/\//, ''))}.</p>
      <div style="background:#fff;border-radius:20px;padding:10px;border:1px solid var(--line);max-width:340px;margin:0 auto 16px" id="pqr"></div>
      <div style="display:flex;gap:10px;margin-bottom:10px"><button class="btn block" data-a="dl">${ICONS.download} Save QR</button><button class="btn quiet block" data-a="share">${ICONS.share} Share link</button></div>
      <button class="btn ink block" data-a="sign">Download a printable sign</button>
      <p style="font-size:13px;color:var(--ink-3);margin-top:8px;text-align:center">A6 size, ready to print at any print shop. For a GCash-only sign, open that QR and tap Print sign.</p>`);
    s.el.querySelector('#pqr').appendChild(canvas);
    s.el.querySelector('[data-a=dl]').onclick = () => canvas.toBlob(b => saveBlob(b, `padalaph-${username}.png`), 'image/png');
    s.el.querySelector('[data-a=share]').onclick = () => shareLink(url, displayName || username);
    s.el.querySelector('[data-a=sign]').onclick = async () => {
      const blob = await makeSign({ headline: 'Scan to pay', name: displayName || '@' + username, detail: 'GCash, Maya, bank and more', source: qrCanvas(url, 960), handle: username });
      if (window.T) T.track('sign_downloaded', { kind: 'page' });
      saveBlob(blob, `padalaph-${username}-sign.png`);
    };
  }

  // 'available' | 'taken' | 'reserved' | 'invalid' | 'error'
  async function usernameStatus(name) {
    try { const { data, error } = await sb.rpc('username_status', { name }); return error ? 'error' : data; } catch { return 'error'; }
  }

  window.P = {
    sb, BUCKET, usernameStatus, PROVIDERS, prov, providerOptions, esc, publicUrl, pageUrl, qrUrl, initials, safeHref, ICONS, toast,
    qrCanvas, makeSign, loadImage, scanQr, cropCard, cardUrl, decodeQrFromImage, parseEmv, guessFromPayload, prepareImage,
    downloadUrl, saveBlob, copyText, shareLink, withAmount, crc16, peso, extractAccount, cleanNumber, maskNumber, isPamasko, ownShareText, slugify, openSheet, showMode, showPageQr
  };
})();
