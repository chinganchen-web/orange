// 大合照 QR Code：把照片傳到協會的 Google 雲端硬碟（apps-script/Code.gs），產生給手機掃的網址
import qrcode from './qrcode.js';
export const endpoint = id => `https://script.google.com/macros/s/${id}/exec`;
// 接受整串網址或只有部署編號
export function parseId(s) {
  const t = String(s || '').trim(), m = t.match(/\/macros\/s\/([\w-]{20,120})/) || t.match(/^([\w-]{20,120})$/);
  return m ? m[1] : null;
}
async function post(cfg, body) {
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 45000);
  try {
    // text/plain：Google Apps Script 不支援跨網域的預檢要求
    const r = await fetch(endpoint(cfg.id), { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ key: cfg.key, ...body }), signal: ac.signal });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'server');
    return j;
  } finally { clearTimeout(to); }
}
export const testCloud = cfg => post(cfg, { test: 1 });
export async function uploadPhoto(cfg, blob) {
  const img = await new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(String(f.result).split(',')[1]); f.onerror = no; f.readAsDataURL(blob); });
  const j = await post(cfg, { img });
  return { days: j.days, url: new URL(`photo.html#${cfg.id}/${j.id}`, location.href.split(/[?#]/)[0]).href };
}
export function qrSVG(text) {
  const q = qrcode(0, 'L'); q.addData(text); q.make();
  return q.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
}
export const errText = e => ({ key: '上傳密碼不對', limit: '今天的照片數量已達上限', size: '照片太大' }[e && e.message] || '連不到雲端，請檢查網路或網址');
