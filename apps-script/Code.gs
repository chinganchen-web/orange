/**
 * 友伴做伙 樂齡動一動：大合照 QR Code 的雲端程式
 * 擁有者：台灣台青柑譜共好協會
 *
 * 做什麼：收下電視／平板傳來的大合照，存進協會的 Google 雲端硬碟，
 *        長輩用手機掃 QR Code 時把那一張照片傳給他。照片檔案本身不公開分享。
 *
 * 第一次使用：選函式「setup」按「執行」，下方會印出「上傳密碼」。
 */
const FOLDER_NAME = '樂齡動一動大合照';
const KEEP_DAYS = 7;          // 幾天後刪除（移到垃圾桶，Google 約 30 天後清空）
const MAX_PER_DAY = 300;      // 一天最多收幾張，避免被濫用
const MAX_BYTES = 3 * 1024 * 1024;

function setup() {
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('KEY')) p.setProperty('KEY', Utilities.getUuid().replace(/-/g, '').slice(0, 12));
  folder_();
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'cleanUp').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('cleanUp').timeBased().everyDays(1).atHour(3).create();
  console.log('設定完成。上傳密碼：' + p.getProperty('KEY'));
}

/** 密碼外流時執行這個，換一組新的（各台裝置要重新設定） */
function newKey() {
  PropertiesService.getScriptProperties().deleteProperty('KEY');
  setup();
}

function doPost(e) {
  try {
    const q = JSON.parse(e.postData.contents), p = PropertiesService.getScriptProperties(), key = p.getProperty('KEY');
    if (!key || q.key !== key) return json_({ ok: false, error: 'key' });
    if (q.test) return json_({ ok: true, days: KEEP_DAYS });
    if (typeof q.img !== 'string' || q.img.length > MAX_BYTES * 1.4) return json_({ ok: false, error: 'size' });
    const bytes = Utilities.base64Decode(q.img);
    if ((bytes[0] & 255) !== 0xFF || (bytes[1] & 255) !== 0xD8) return json_({ ok: false, error: 'type' });
    const now = new Date(), day = Utilities.formatDate(now, 'Asia/Taipei', 'yyyyMMdd');
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const c = (p.getProperty('COUNT') || '').split(':'), n = c[0] === day ? +c[1] : 0;
      if (n >= MAX_PER_DAY) return json_({ ok: false, error: 'limit' });
      p.setProperty('COUNT', day + ':' + (n + 1));
    } finally { lock.releaseLock(); }
    const name = '大合照_' + Utilities.formatDate(now, 'Asia/Taipei', 'yyyy-MM-dd_HHmmss') + '.jpg';
    const file = folder_().createFile(Utilities.newBlob(bytes, 'image/jpeg', name));
    return json_({ ok: true, id: file.getId(), days: KEEP_DAYS });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  }
}

function doGet(e) {
  const id = e && e.parameter && e.parameter.id;
  if (!id || !/^[\w-]{20,80}$/.test(id)) return json_({ ok: false, error: 'id' });
  try {
    const file = DriveApp.getFileById(id), home = folder_().getId();
    // 只給這個資料夾裡、還沒過期的照片，協會雲端硬碟的其他檔案一律不給
    let mine = false;
    for (const it = file.getParents(); it.hasNext();) if (it.next().getId() === home) mine = true;
    if (!mine || file.isTrashed() || expired_(file)) return json_({ ok: false, error: 'gone' });
    return json_({ ok: true, name: file.getName(), img: Utilities.base64Encode(file.getBlob().getBytes()) });
  } catch (err) {
    return json_({ ok: false, error: 'gone' });
  }
}

/** 每天凌晨自動執行：刪除過期照片 */
function cleanUp() {
  for (const it = folder_().getFiles(); it.hasNext();) { const f = it.next(); if (expired_(f)) f.setTrashed(true); }
}

function expired_(f) { return Date.now() - f.getDateCreated().getTime() > KEEP_DAYS * 864e5; }
function folder_() {
  const p = PropertiesService.getScriptProperties(), id = p.getProperty('FOLDER');
  if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (err) {} }
  const f = DriveApp.createFolder(FOLDER_NAME);
  p.setProperty('FOLDER', f.getId());
  return f;
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
