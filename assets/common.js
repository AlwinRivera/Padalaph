/* PadalaPH shared helpers. Loaded after vendor/supabase.js, vendor/qrcode.js, config.js */
(function () {
  const cfg = window.PADALA_CONFIG;
  const sb = window.supabase.createClient(cfg.url, cfg.key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  const BUCKET = 'qr-images';

  const PROVIDERS = {
    gcash:     { name: 'GCash' },
    maya:      { name: 'Maya' },
    bank:      { name: 'Bank / QR Ph' },
    gotyme:    { name: 'GoTyme' },
    seabank:   { name: 'SeaBank' },
    shopeepay: { name: 'ShopeePay' },
    other:     { name: 'Iba pa' }
  };

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function publicUrl(path) {
    if (!path) return '';
    return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }

  function pageUrl(username) {
    return location.origin + '/' + username;
  }

  function initials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  function safeHref(url) {
    return /^https?:\/\//i.test(url || '') ? url : '#';
  }

  // ---------- toast ----------
  let toastTimer;
  function toast(text) {
    let el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  // ---------- QR generation (to canvas) ----------
  function qrCanvas(text, px = 640) {
    const qr = window.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const n = qr.getModuleCount();
    const margin = 4;
    const total = n + margin * 2;
    const cell = Math.max(1, Math.floor(px / total));
    const size = cell * total;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#0D0D0D';
    for (let r = 0; r < n; r++)
      for (let col = 0; col < n; col++)
        if (qr.isDark(r, col)) ctx.fillRect((col + margin) * cell, (r + margin) * cell, cell, cell);
    return c;
  }

  // ---------- QR reading (jsQR loaded on demand pages) ----------
  function loadImage(src) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = src;
    });
  }

  async function decodeQrFromImage(img) {
    if (!window.jsQR) return null;
    const tries = [1400, 900, 600];
    for (const max of tries) {
      const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h);
      const out = window.jsQR(data.data, w, h, { inversionAttempts: 'attemptBoth' });
      if (out && out.data) return out.data;
    }
    return null;
  }

  // Parse top-level EMV (QR Ph) TLV fields: { '59': 'JUAN D.', '26': '...' }
  function parseEmv(payload) {
    const out = {};
    if (!payload || !/^000201/.test(payload)) return null;
    let i = 0;
    while (i + 4 <= payload.length) {
      const tag = payload.substr(i, 2);
      const len = parseInt(payload.substr(i + 2, 2), 10);
      if (isNaN(len)) break;
      out[tag] = payload.substr(i + 4, len);
      i += 4 + len;
    }
    return out;
  }

  // Best-effort guess of provider + account name from a QR Ph payload
  function guessFromPayload(payload) {
    const res = { provider: null, accountName: null, isQrPh: false };
    const emv = parseEmv(payload);
    if (!emv) return res;
    res.isQrPh = true;
    const up = payload.toUpperCase();
    if (up.includes('GXCHPH')) res.provider = 'gcash';
    else if (up.includes('PAPHPH')) res.provider = 'maya';
    else if (up.includes('GOTYPH')) res.provider = 'gotyme';
    else if (up.includes('SEABPH') || up.includes('SEABANK')) res.provider = 'seabank';
    else if (up.includes('SHOPEE') || up.includes('SPAYPH')) res.provider = 'shopeepay';
    else res.provider = 'bank';
    if (emv['59']) res.accountName = emv['59'].trim();
    return res;
  }

  // Resize an image file; returns { blob, ext, img }
  async function prepareImage(file, maxSide = 1200, preferPng = true) {
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImage(url);
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const toBlob = (type, q) => new Promise(r => c.toBlob(r, type, q));
      let blob = preferPng ? await toBlob('image/png') : null;
      let ext = 'png';
      if (!blob || blob.size > 1.5 * 1024 * 1024) { blob = await toBlob('image/jpeg', 0.9); ext = 'jpg'; }
      return { blob, ext, img };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function downloadUrl(url, filename) {
    try {
      const r = await fetch(url);
      const blob = await r.blob();
      downloadBlob(blob, filename);
    } catch (e) {
      window.open(url, '_blank', 'noopener');
    }
  }

  function downloadBlob(blob, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); toast('Nakopya na ang link'); }
    catch { prompt('Kopyahin ang link:', text); }
  }

  async function shareLink(url, title) {
    if (navigator.share) {
      try { await navigator.share({ title, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    copyText(url);
  }

  // Modal showing a generated QR for a URL, with download/share
  function showPageQrModal(username, displayName) {
    const url = pageUrl(username);
    const canvas = qrCanvas(url, 720);
    const wrap = document.createElement('div');
    wrap.className = 'modal';
    wrap.innerHTML = `
      <div class="modal-box" role="dialog" aria-modal="true" aria-label="QR ng page">
        <button class="icon-btn modal-close" aria-label="Isara">✕</button>
        <h3>QR ng page ni ${esc(displayName || '@' + username)}</h3>
        <div style="font-size:14px;color:var(--ink-3)">${esc(url.replace(/^https?:\/\//, ''))}</div>
        <div class="modal-qr"></div>
        <div class="modal-actions">
          <button class="btn" data-act="dl">I-save ang QR</button>
          <button class="btn ghost" data-act="share">I-share ang link</button>
        </div>
      </div>`;
    wrap.querySelector('.modal-qr').appendChild(canvas);
    const close = () => wrap.remove();
    wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
    wrap.querySelector('.modal-close').onclick = close;
    wrap.querySelector('[data-act=dl]').onclick = () => canvas.toBlob(b => downloadBlob(b, `padalaph-${username}-qr.png`), 'image/png');
    wrap.querySelector('[data-act=share]').onclick = () => shareLink(url, displayName || username);
    document.addEventListener('keydown', function onKey(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', onKey); } });
    document.body.appendChild(wrap);
  }

  window.P = {
    sb, BUCKET, PROVIDERS, esc, publicUrl, pageUrl, initials, safeHref, toast,
    qrCanvas, loadImage, decodeQrFromImage, parseEmv, guessFromPayload, prepareImage,
    downloadUrl, downloadBlob, copyText, shareLink, showPageQrModal
  };
})();
