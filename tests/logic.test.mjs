// 用模擬骨架測試計數邏輯：node tests/logic.test.mjs
import { createCounter, kcal, stars, foodFor, qty, personalUp, EXERCISES, CATS, BROCADE, SHAOLIN, FORMS, MOVES, standMetric, isSeated, planCourse, dayNo, avoidSet, skipForms, AVOID, PLAN, makeQuiz, treeState, weekDays, dayStr, THINK } from '../logic.js';

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const noise = s => (rnd() + rnd() + rnd() - 1.5) * s; // 約 ±s
const AR = 0.75, TORSO = 0.25, ARM = 0.22;

// 依參數產生 33 點；armDeg：手臂與「往下」的夾角；gapL/gapR：膝比髖低多少（軀幹長倍數）
function pose({ armDeg = 15, gapL = 0.9, gapR = 0.9, wide = false, jitter = 0.004, hideHips = false, lean = 0, hug = false, swingH = null }) {
  const lm = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0.9 }));
  const sY = 0.3, hY = sY + TORSO, put = (i, x, y) => (lm[i] = { x: (x + noise(jitter)) / AR * AR, y: y + noise(jitter), visibility: 0.95 });
  put(11, 0.42, sY); put(12, 0.58, sY);
  put(23, 0.45, hY); put(24, 0.55, hY);
  const r = armDeg * Math.PI / 180;
  // 手臂往外側（wide）或往前上方（正面看幾乎在身體側邊）
  const dx = Math.sin(r) * ARM * (wide ? 1 : 0.35), dy = Math.cos(r) * ARM;
  // x 座標要換回未乘 AR 的正規化值：armMetric 會乘 AR
  put(15, 0.42 - dx / AR, sY + dy); put(16, 0.58 + dx / AR, sY + dy);
  put(13, 0.42 - dx / AR / 2, sY + dy / 2); put(14, 0.58 + dx / AR / 2, sY + dy / 2);
  put(25, 0.45, hY + gapL * TORSO); put(26, 0.55, hY + gapR * TORSO);
  put(27, 0.45, hY + gapL * TORSO + 0.2); put(28, 0.55, hY + gapR * TORSO + 0.2);
  // 抱球：手腕在胸前、靠近中線，手肘在外側
  if (hug) { put(15, 0.47, sY + 0.1); put(16, 0.53, sY + 0.1); put(13, 0.40, sY + 0.13); put(14, 0.60, sY + 0.13); }
  // 甩手：手腕高出髖部 swingH 個軀幹長（往前甩時在身體前方）
  if (swingH !== null) { put(15, 0.44, hY - swingH * TORSO); put(16, 0.56, hY - swingH * TORSO); put(13, 0.42, sY + 0.12); put(14, 0.58, sY + 0.12); }
  if (lean) for (const i of [11, 12, 13, 14, 15, 16]) lm[i].x += lean * TORSO / AR;
  if (hideHips) for (const i of [23, 24, 25, 26, 27, 28]) lm[i].visibility = 0.1;
  return lm;
}

function run(ex, frames) {
  const c = createCounter(ex);
  let last;
  frames.forEach((f, i) => (last = c.update(f === null ? null : pose(f), i / 30, AR)));
  return last;
}

// 一下＝從 a 到 b 再回 a，cycleS 秒
function cycles(n, key, a, b, cycleS = 3, extra = {}) {
  const out = [];
  for (let k = 0; k < n; k++) for (let i = 0; i < cycleS * 30; i++) {
    const ph = (1 - Math.cos(2 * Math.PI * i / (cycleS * 30))) / 2;
    out.push({ ...extra, [key]: a + (b - a) * ph });
  }
  return out;
}
const hold = (n, f) => Array.from({ length: n }, () => (f === null ? null : { ...f }));
function steps(n, base, top, stepS = 0.8) {
  const out = [];
  for (let k = 0; k < n; k++) for (let i = 0; i < stepS * 30; i++) {
    const ph = Math.sin(Math.PI * i / (stepS * 30));
    const g = base - (base - top) * ph;
    out.push(k % 2 ? { gapL: base, gapR: g } : { gapL: g, gapR: base });
  }
  return out;
}

const results = [];
const check = (name, got, want) => results.push([name, got, want, typeof want === 'function' ? want(got) : got === want]);

check('舉手 10 下', run('arms', [...hold(30, { armDeg: 15 }), ...cycles(10, 'armDeg', 15, 165)]).count, 10);
check('舉手只舉到胸前（90°）不算', run('arms', [...hold(30, { armDeg: 15 }), ...cycles(6, 'armDeg', 15, 90)]).count, 0);
check('舉手慢速（每下 6 秒）', run('arms', [...hold(30, { armDeg: 15 }), ...cycles(5, 'armDeg', 15, 165, 6)]).count, 5);
check('舉手看不到腰（改用手腕高度）', run('arms', [...hold(30, { armDeg: 15, hideHips: true }), ...cycles(8, 'armDeg', 15, 170, 3, { hideHips: true })]).count, 8);
check('展翅 8 下', run('wings', [...hold(30, { armDeg: 15, wide: true }), ...cycles(8, 'armDeg', 15, 92, 3, { wide: true })]).count, 8);
check('展翅只打開 55° 不算', run('wings', [...hold(30, { armDeg: 15, wide: true }), ...cycles(5, 'armDeg', 15, 55, 3, { wide: true })]).count, 0);
const sitStand = cycles(5, 'gapL', 0.15, 0.9, 4).map(f => ({ gapL: f.gapL, gapR: f.gapL }));
check('坐站 5 下', run('stand', [...hold(30, { gapL: 0.15, gapR: 0.15 }), ...sitStand]).count, 5);
const halfStand = cycles(5, 'gapL', 0.15, 0.5, 4).map(f => ({ gapL: f.gapL, gapR: f.gapL }));
check('坐站只起身一半不算', run('stand', [...hold(30, { gapL: 0.15, gapR: 0.15 }), ...halfStand]).count, 0);
check('站著踏步 20 步', run('march', [...hold(30, {}), ...steps(20, 0.9, 0.4)]).count, 20);
check('坐著踏步 12 步', run('march', [...hold(30, { gapL: 0.2, gapR: 0.2 }), ...steps(12, 0.2, -0.05)]).count, 12);
check('坐著小幅抬膝（0.2 軀幹長）12 步', run('march', [...hold(30, { gapL: 0.2, gapR: 0.2 }), ...steps(12, 0.2, 0.0)]).count, 12);
check('坐著踏步動作太小（0.1）不算', run('march', [...hold(30, { gapL: 0.2, gapR: 0.2 }), ...steps(12, 0.2, 0.1)]).count, 0);
check('站著靜止 20 秒不算（踏步）', run('march', hold(600, { jitter: 0.008 })).count, 0);
check('站著靜止 20 秒不算（舉手）', run('arms', hold(600, { armDeg: 15, jitter: 0.008 })).count, 0);
const transition = [...hold(30, {}), ...steps(10, 0.9, 0.4), ...Array.from({ length: 60 }, (_, i) => ({ gapL: 0.9 - 0.7 * i / 59, gapR: 0.9 - 0.7 * i / 59 })), ...hold(150, { gapL: 0.2, gapR: 0.2 }), ...steps(10, 0.2, -0.05)];
check('踏步中途坐下（誤算 ≤2）', run('march', transition).count, n => n >= 20 && n <= 22);
const lost = run('arms', [...hold(30, { armDeg: 15 }), ...hold(60, null)]);
check('人離開畫面會提示', lost.cue, '找不到人，請到畫面中間');
const act = run('arms', [...hold(30, { armDeg: 15 }), ...cycles(10, 'armDeg', 15, 165)]);
check('運動時間約 28–31 秒', +act.active.toFixed(1), s => s > 27 && s < 32);
check('卡路里 2.8 MET、60kg、30 秒', +kcal(2.8, 60, 30).toFixed(3), 1.134);
check('食物：1 大卡', foodFor(1).text, '1/3 顆小番茄');
check('食物：4.6 大卡', foodFor(4.6).text, '1 顆葡萄');
check('食物：22.7 大卡', foodFor(22.7).text + '／' + foodFor(22.7).bread, '1 片蘇打餅乾／1/3 片吐司');
check('食物：60 大卡', foodFor(60).text, '1 個柑橘');
check('食物：140 大卡', foodFor(140).text, '2 片吐司');
check('食物：300 大卡', foodFor(300).text, '1 碗白飯');
check('份量說法', [qty(0.1, '片'), qty(0.5, '片'), qty(2.6, '顆'), qty(12.4, '顆')].join(','), '不到 1/4 片,半片,2 顆半,12 顆');
check('搖果樹 從左邊開始、來回 5 次＝11 下', run('sway', [...hold(30, {}), ...cycles(5, 'lean', 0, 1, 4).map(f => ({ lean: (f.lean * 2 - 1) * 0.3 }))]).count, 11);
check('搖果樹 只傾一點點（0.1）不算', run('sway', [...hold(30, {}), ...cycles(5, 'lean', -0.1, 0.1, 3)]).count, 0);
check('搖果樹 只傾同一邊只算 1 下', run('sway', [...hold(30, {}), ...cycles(5, 'lean', 0, 0.3, 3)]).count, 1);
check('個人化：舉手最高 120° → 門檻 106.5', +personalUp('arms', 120).toFixed(1), 106.5);
check('個人化：舉得很高不會變難（上限 140）', personalUp('arms', 175), 140);
check('個人化：幅度太小用下限', personalUp('arms', 70), 100);
check('個人化：坐站下限 0.48', personalUp('stand', 0.5), 0.48);
check('個人化門檻 106 可數到只舉 125° 的 6 下', (() => { const c = createCounter('arms', { up: personalUp('arms', 125) }); let st; [...hold(30, { armDeg: 15 }), ...cycles(6, 'armDeg', 15, 125)].forEach((f, i) => (st = c.update(pose(f), i / 30, AR))); return st.count; })(), 6);
check('站樁：抱球 21 秒＝4 顆（每 5 秒 1 顆）', run('zhuang', [...hold(30, {}), ...hold(21 * 30, { hug: true })]).count, 4);
check('站樁：只算站穩的時間（約 21 秒）', run('zhuang', [...hold(30, {}), ...hold(21 * 30, { hug: true }), ...hold(90, {})]).active, v => v > 20 && v < 22);
check('站樁：手放下不算', run('zhuang', hold(20 * 30, {})).count, 0);
check('站樁：手往兩旁打開（展翅）不算', run('zhuang', hold(20 * 30, { armDeg: 90, wide: true })).count, 0);
check('站樁：手舉過頭不算', run('zhuang', hold(20 * 30, { armDeg: 165 })).count, 0);
check('站樁：中途手放下 0.4 秒不中斷', run('zhuang', [...hold(4 * 30, { hug: true }), ...hold(12, {}), ...hold(2 * 30, { hug: true })]).count, 1);
check('站樁：中途放下 2 秒要重新計', run('zhuang', [...hold(4 * 30, { hug: true }), ...hold(60, {}), ...hold(4 * 30, { hug: true })]).count, 0);
check('甩手 8 下', run('swing', [...hold(30, { swingH: -0.05 }), ...cycles(8, 'swingH', -0.05, 0.5, 1.8)]).count, 8);
check('甩手 只甩到 0.2 不算', run('swing', [...hold(30, { swingH: -0.05 }), ...cycles(6, 'swingH', -0.05, 0.2, 1.8)]).count, 0);
check('甩手 看不到髖部也能數', run('swing', [...hold(30, { swingH: -0.05, hideHips: true }), ...cycles(8, 'swingH', -0.05, 0.5, 1.8, { hideHips: true })]).count, 8);
check('分類：養生功有站樁和甩手', EXERCISES.filter(e => e.cats.includes('qigong')).map(e => e.id).join() + '|' + CATS.some(c => c.id === 'qigong'), 'brocade,shaolin,cloud,zhuang,swing|true');
// ---------- 八段錦 ----------
// a：左右手 [往外, 往下]（以軀幹長為單位，相對肩膀）；turn 鼻子偏移（肩寬）；bend 往前彎的角度；heel 站著腳跟抬高；kneeUp 坐著腳跟抬高
function bpose({ L = [0.05, 0.95], R = [0.05, 0.95], turn = 0, bend = 0, heel = 0, kneeUp = 0, lean = 0, sit = 0, one = 0, shrug = 0 }) {
  const T = 0.25, sw = 0.16, hY = 0.6 + .14 * sit - heel * T, sY = hY - T * Math.cos(bend * Math.PI / 180) - shrug * T, n = () => (Math.random() - .5) * 0.004;
  const lm = Array.from({ length: 33 }, () => ({ x: .5, y: .5, visibility: .9 })), put = (i, x, y) => lm[i] = { x: .5 + (x + n()) / AR, y: y + n(), visibility: .95 };
  const lx = lean * T;
  put(11, -sw / 2 + lx, sY); put(12, sw / 2 + lx, sY); put(23, -.05, hY); put(24, .05, hY);
  put(7, -.035 + lx, sY - .09); put(8, .035 + lx, sY - .09); put(0, turn * sw + lx, sY - .08);
  put(15, -sw / 2 + lx - L[0] * T, sY + L[1] * T); put(16, sw / 2 + lx + R[0] * T, sY + R[1] * T);
  put(13, -sw / 2 + lx - L[0] * T / 2, sY + L[1] * T / 2); put(14, sw / 2 + lx + R[0] * T / 2, sY + R[1] * T / 2);
  put(25, -.05, .8 - kneeUp * T - one * T); put(26, .05, .8 - kneeUp * T);
  return lm;
}
const mix = (a, b, k) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(q => { const d = q === 'L' || q === 'R' ? [0.05, 0.95] : 0, x = a[q] ?? d, y = b[q] ?? d; return [q, Array.isArray(x) ? x.map((v, i) => v + (y[i] - v) * k) : x + (y - x) * k]; }));
const FORM = [
  [{}, { L: [0.1, -0.95], R: [0.1, -0.95] }], [{ L: [-0.2, 0.2], R: [-0.2, 0.2] }, { L: [0.95, 0], R: [-0.1, 0.05] }, { L: [-0.1, 0.05], R: [0.95, 0] }],
  [{}, { L: [0.1, -0.95] }, { R: [0.1, -0.95] }], [{}, { turn: .22 }, { turn: -.22 }], [{}, { lean: .22 }, { lean: -.22 }],
  [{}, { bend: 38, L: [0, 1.2], R: [0, 1.2] }], [{ L: [0, .8], R: [0, .8] }, { L: [-.1, .1], R: [0, .8] }, { L: [0, .8], R: [-.1, .1] }], [{}, { heel: .09 }],
];
function brun(f, moves, n, k = 1, fps = 30, sec = 3) {
  const c = createCounter('brocade'); c.setForm(f); let st, t = 0;
  for (let i = 0; i < fps; i++, t += 1 / fps) st = c.update(bpose(moves[0]), t, AR);
  for (let r = 0; r < n; r++) { const to = moves[1 + r % (moves.length - 1)]; for (let i = 0; i < sec * fps; i++, t += 1 / fps) st = c.update(bpose(mix(moves[0], to, k * (1 - Math.cos(2 * Math.PI * i / (sec * fps))) / 2)), t, AR); }
  return st.count;
}
BROCADE.forEach((F, f) => {
  check(`八段錦第 ${f + 1} 式 ${F.name}：做 ${F.reps} 下數 ${F.reps}（多做 2 下不多算）`, brun(f, FORM[f], F.reps + 2), F.reps);
  check(`八段錦第 ${f + 1} 式：每秒 8 格也數得到`, brun(f, FORM[f], F.reps, 1, 8), F.reps);
  check(`八段錦第 ${f + 1} 式：每秒只有 4 格也數得到`, brun(f, FORM[f], F.reps, 1, 4), F.reps);
  check(`八段錦第 ${f + 1} 式：坐著不動 20 秒不算`, brun(f, [FORM[f][0], FORM[f][0]], 7), 0);
  check(`八段錦第 ${f + 1} 式：只做三成不算`, brun(f, FORM[f], F.reps, .3), 0);
});
check('八段錦第 3 式：兩手一起舉不算單舉', brun(2, FORM[0], 4), 0);
check('八段錦第 2 式：兩手一起打開不算開弓', brun(1, [{}, { L: [0.95, 0], R: [0.95, 0] }], 4), 0);
check('八段錦第 8 式：坐著抬腳跟也算', brun(7, [{}, { kneeUp: .09 }], 7), 7);
check('八段錦第 8 式：真的坐著，抬腳跟 7 下', brun(7, [{ sit: 1 }, { sit: 1, kneeUp: .12 }], 7), 7);
check('八段錦第 8 式：坐著聳肩、挺胸不算', brun(7, [{ sit: 1 }, { sit: 1, shrug: .1 }], 7), 0);
check('八段錦第 8 式：坐著只抬一腳不算', brun(7, [{ sit: 1 }, { sit: 1, one: .3 }], 7), 0);
check('八段錦第 8 式：站著踮腳 7 下', brun(7, [{}, { heel: .09 }], 7), 7);
{ const c = createCounter('brocade'); c.setForm(7); let t = 0; const cues = new Set(); for (const k of [0, .12, .5]) for (let i = 0; i < 60; i++, t += 1 / 30) cues.add(c.update(bpose({ sit: 1, kneeUp: k * Math.min(1, i / 20) }), t, AR).cue);
  check('八段錦第 8 式：坐著的提示是「只抬腳跟」，抬整條腿會提醒', [...cues].some(x => x === '腳尖踩住，只抬腳跟') && [...cues].some(x => x === '腳尖踩著地就好，不用抬腿'), true); }
check('坐著、站著分得出來', [isSeated(standMetric(bpose({ sit: 1 }), AR)), isSeated(standMetric(bpose({}), AR))].join(), 'true,false');
check('八段錦：只有一邊能動也能完成', brun(2, [{}, { L: [0.1, -0.95] }], 4), 4);
check('八段錦：總次數與八式加總一致', EXERCISES.find(e => e.id === 'brocade').total, BROCADE.reduce((a, f) => a + f.reps, 0));
check('少林八段錦：總次數與八式加總一致', EXERCISES.find(e => e.id === 'shaolin').total, SHAOLIN.reduce((a, f) => a + f.reps, 0));
// ---------- 少林八段錦與樂齡動作 ----------
// 腳：kL/kR 抬膝（軀幹長）、eL/eR 小腿往前伸直 0–1、oL/oR 腳踝往外（軀幹長）
function lpose(o) {
  const lm = bpose(o), T = 0.25, n = () => (Math.random() - .5) * 0.004;
  for (const [k, a, d, kk, e, out] of [[25, 27, -1, o.kL || 0, o.eL || 0, o.oL || 0], [26, 28, 1, o.kR || 0, o.eR || 0, o.oR || 0]]) {
    const kx = d * .05 + d * out * T * .5, ky = .8 - kk * T;
    lm[k] = { x: .5 + (kx + n()) / AR, y: ky + n(), visibility: .95 };
    lm[a] = { x: .5 + (d * .05 + d * out * T + n()) / AR, y: ky + .2 * (1 - .85 * e) - Math.abs(out) * .03 + n(), visibility: .95 };
  }
  return lm;
}
// 依關鍵姿勢循環做 n 次
function krun(id, keys, n, { fps = 30, sec = 1.2, form = 0, k = 1 } = {}) {
  const c = createCounter(id); c.setForm(form); let st, t = 0;
  for (let i = 0; i < fps; i++, t += 1 / fps) st = c.update(lpose(keys[0]), t, AR);
  for (let r = 0; r < n; r++) for (let j = 0; j < keys.length; j++) { const a = keys[j], b = keys[(j + 1) % keys.length]; for (let i = 0; i < Math.round(sec * fps); i++, t += 1 / fps) st = c.update(lpose(mix(a, b, k * (1 - Math.cos(Math.PI * i / (sec * fps))) / 2)), t, AR); }
  return st.count;
}
const UP = { L: [.1, -.95], R: [.1, -.95] }, TEE = { L: [.95, 0], R: [.95, 0] }, PALM = { L: [-.24, .25], R: [-.24, .25] }, CL = { L: [.9, .1], R: [-1.3, .3] }, CR = { L: [-1.3, .3], R: [.9, .1] };
for (const fps of [30, 8, 4]) {
  check(`坐姿伸腳 左右各 4 下（每秒 ${fps} 格）`, krun('kick', [{}, { eL: 1 }, {}, { eR: 1 }], 4, { fps }), 8);
  check(`扶椅側抬腿 左右各 4 下（每秒 ${fps} 格）`, krun('sideleg', [{}, { oL: .6 }, {}, { oR: .6 }], 4, { fps }), 8);
  check(`體側伸展 左右各 4 下（每秒 ${fps} 格）`, krun('sidebend', [UP, { ...UP, lean: .25 }, UP, { ...UP, lean: -.25 }], 4, { fps }), 8);
  check(`雲手 左右各 4 下（每秒 ${fps} 格）`, krun('cloud', [CL, CR], 4, { fps }), v => v === 8 || v === 9);
  check(`舉手展臂 5 下（每秒 ${fps} 格）`, krun('openup', [{}, UP, TEE], 5, { fps }), 5);
  SHAOLIN.forEach((F, f) => { const K = { both: [{}, UP], bow: null, single: [{}, { L: [.1, -.95] }, {}, { R: [.1, -.95] }], diag: [{}, { L: [.65, -.6], R: [.4, .8] }, {}, { R: [.65, -.6], L: [.4, .8] }], lean: [{}, { lean: .2 }, {}, { lean: -.2 }], pray: [TEE, UP, PALM] }[F.kind]; if (K) check(`少林第 ${f + 1} 式 ${F.name} 數 ${F.reps}（每秒 ${fps} 格）`, krun('shaolin', K, F.reps + 1, { fps, form: f }), F.reps); });
}
check('坐姿伸腳：只抬膝蓋不算', krun('kick', [{}, { kL: .4 }, {}, { kR: .4 }], 4), 0);
check('坐姿伸腳：只伸三成不算', krun('kick', [{}, { eL: .3 }, {}, { eR: .3 }], 4), 0);
check('扶椅側抬腿：兩腳站開不算', krun('sideleg', [{}, { oL: .5, oR: .5 }], 5), 0);
check('扶椅側抬腿：原地踏步不算', krun('sideleg', [{}, { kL: .4 }, {}, { kR: .4 }], 4), 0);
check('體側伸展：手沒舉高不算', krun('sidebend', [{}, { lean: .25 }, {}, { lean: -.25 }], 4), 0);
check('雲手：手垂著左右晃不算', krun('cloud', [{ lean: .2 }, { lean: -.2 }], 5), 0);
check('雲手：兩手在胸前不動不算', krun('cloud', [PALM, PALM], 5), 0);
check('舉手展臂：只舉高、沒往旁邊打開不算', krun('openup', [{}, { L: [.05, -.95], R: [.05, -.95] }, { L: [-.1, .2], R: [-.1, .2] }], 5), 0);
check('舉手展臂：只展翅不算', krun('openup', [{}, TEE], 5), 0);
check('少林第 4 式：兩手一起舉不算', krun('shaolin', [{}, UP], 4, { form: 3 }), 0);
check('少林第 7 式：只舉手沒合掌不算', krun('shaolin', [TEE, UP], 4, { form: 6 }), 0);
for (const id of Object.keys(MOVES)) check(`${byIdName(id)}：站著不動 20 秒不算`, krun(id, [{}, {}], 8), 0);
function byIdName(id) { return EXERCISES.find(e => e.id === id).name; }

check('星星', [stars(0, 10), stars(3, 10), stars(6, 10), stars(10, 10)].join(), '0,1,2,3');

// ---------- 今日身體狀況、課表 ----------
{ const names = b => planCourse(b).segs.map(q => q.ex || 'rest').join();
  check('課表：沒有要避開時照原本', names({}), 'wings,march,brocade,rest,swing,sway,reach,zhuang');
  check('課表：原本的段落名稱和秒數', planCourse({}).segs.map(q => `${q.name || ''}${q.sec || ''}`).join('|'), '暖身：展翅擴胸40|暖身：原地踏步40||休息喝水60|90|遊戲：搖果樹60|遊戲：打柑橘60|收操：抱球深呼吸60');
  check('課表：保護膝蓋', names({ knee: 1 }), 'wings,openup,brocade,rest,swing,sway,reach,zhuang');
  check('課表：保護下背', names({ back: 1 }), 'wings,march,brocade,rest,swing,quiz,reach,zhuang');
  check('課表：保護肩膀', names({ shoulder: 1 }), 'cloud,march,brocade,rest,swing,sway,think,zhuang');
  check('課表：比較累', names({ low: 1 }), 'wings,march,brocade,rest,sway,zhuang');
  check('課表：比較累時八段錦每式 4 下', planCourse({ low: 1 }).segs.find(q => q.ex === 'brocade').reps, 4);
  const n1 = b => planCourse(b, 1).segs.map(q => q.ex || 'rest').join();
  check('課表：輪到動腦摘果的那天', n1({}), 'wings,march,brocade,rest,swing,sway,quiz,zhuang');
  check('課表：兩種日子一樣長', [0, 1].map(d => planCourse({}, d).segs.reduce((a, q) => a + (q.sec || 0), 0)).join(), '410,410');
  check('課表：動腦日＋保護下背，動腦摘果不重複', n1({ back: 1 }), 'wings,march,brocade,rest,swing,quiz,reach,zhuang');
  check('課表：動腦日＋保護肩膀', n1({ shoulder: 1 }), 'cloud,march,brocade,rest,swing,sway,quiz,zhuang');
  check('課表：隔天輪流，跨月跨年也不會連兩天', Array.from({ length: 400 }, (_, i) => dayNo(new Date(2026, 11, 26 + i)) % 2).every((v, i) => v === (i + 1) % 2), true);
  let bad = [];
  for (const dd of [0, 1]) for (let m = 0; m < 16; m++) { const b = { low: m & 1, knee: m & 2, back: m & 4, shoulder: m & 8 }, no = avoidSet(b), g = planCourse(b, dd).segs, ex = g.filter(q => q.ex).map(q => q.ex);
    if (ex.some(e => no.has(e)) || new Set(ex).size !== ex.length || ex.length < 3 || !ex.includes('brocade') || ex.at(-1) !== 'zhuang') bad.push(m);
    for (const f of ['brocade', 'shaolin']) if (8 - skipForms(f, b).size < 1 && !(f === 'shaolin')) bad.push(`${f}${m}`); }
  check('課表：16 種身體狀況都排得出來，沒有要避開的動作、沒有重複', bad.join(), '');
  check('八段錦：保護下背跳過第 5、6 式', [...skipForms('brocade', { back: 1 })].join(), '4,5'); }
// ---------- 動腦題 ----------
{ let bad = 0, long = 0, L = 0, rg = 0; const kinds = {}; const used = new Set(); let dup = 0;
  for (let i = 0; i < 4000; i++) { const q = makeQuiz(); kinds[q.kind] = (kinds[q.kind] || 0) + 1; L += q.ok === 0;
    if (q.a.some(x => [...x].length > 3) || [...q.q].length > 11) long++;
    if (q.kind === 'color' ? q.col[0] === q.col[1] : q.a[0] === q.a[1]) bad++;
    if (q.kind === 'calc') { const m = q.q.match(/(\d+) ([＋－]) (\d+)/), v = m[2] === '＋' ? +m[1] + +m[3] : m[1] - m[3]; if (+q.a[q.ok] !== v || +q.a[1 - q.ok] < 0) bad++; }
    if (q.kind === 'size') { const big = q.q.includes('大'), [g, w] = [+q.a[q.ok], +q.a[1 - q.ok]]; if (big ? g <= w : g >= w) bad++; }
    if (q.kind === 'color') { const n = { 黃: '#ffd34f', 藍: '#2f6fd0', 紅: '#e5392f', 綠: '#2f9a55' }[q.q[1]]; if (q.col[q.ok] !== n) bad++; if (q.col.includes('#e5392f') && q.col.includes('#2f9a55')) rg++; } }
  for (let i = 0; i < 30; i++) { const q = makeQuiz(Math.random, used); if (used.has(q.key)) dup++; used.add(q.key); }
  check('動腦題 4000 題：答案都對', bad, 0); check('動腦題：字數不超過', long, 0); check('動腦題：紅綠不同題', rg, 0);
  check('動腦題：對的答案左右各半', L > 1800 && L < 2200, true); check('動腦題：四類都有', Object.keys(kinds).sort().join(), 'calc,color,pick,size'); check('動腦題：30 題不重複', dup, 0); }
// ---------- 柑橘樹、星期 ----------
check('柑橘樹：各階段', [0, 1, 5, 10, 14, 19, 20, 21, 40].map(d => { const s = treeState(d); return `${s.name}${s.need}/${s.done}`; }).join(), '種子1/0,發芽4/0,長葉子5/0,長高了4/0,開花6/0,開花1/0,結果0/1,發芽4/1,結果0/2');
check('這週七天從星期一開始', weekDays(new Date(2026, 11, 27)).join(), '2026-12-21,2026-12-22,2026-12-23,2026-12-24,2026-12-25,2026-12-26,2026-12-27');
check('跨年的一週', weekDays(new Date(2027, 0, 1)).join().slice(0, 32), '2026-12-28,2026-12-29,2026-12-30');
// ---------- 新動作的計數 ----------
{ const c = createCounter('chair30'); let t = 0; for (let k = 0; k < 6; k++) for (const sit of [1, 0]) for (let i = 0; i < 40; i++, t += 1 / 30) c.update(bpose({ sit }), t, AR); check('30 秒坐站：計數和椅子坐站一樣', c.count, 6); }
check('邊踏步邊想：題目沒有重複', new Set(THINK).size, THINK.length);

let fail = 0;
for (const [n, g, w, pass] of results) { console.log(pass ? 'PASS' : 'FAIL', n, '→', g, typeof w === 'function' ? '' : `(預期 ${w})`); if (!pass) fail++; }
console.log(fail ? `${fail} 項失敗` : `全部 ${results.length} 項通過`);
process.exit(fail ? 1 : 0);
