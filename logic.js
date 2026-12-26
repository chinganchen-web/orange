// 樂齡動一動：動作計數與卡路里換算（純邏輯，不碰畫面，方便測試）
// 骨架點位依 MediaPipe Pose 33 點：11/12 肩、15/16 腕、23/24 髖、25/26 膝

// MET60+：2024 高齡者身體活動代謝當量表（Older Adult Compendium, Willis et al. 2024），
// 1 MET60+ = 2.7 mL/kg/min。各動作取表中最接近的項目估算。
export const EXERCISES = [
  { id: 'arms', cats: ['seat', 'arm'], name: '舉手伸展', tip: '雙手慢慢舉高過頭，再放下來', need: '上半身和腰部入鏡', seated: true, met: 2.8, metRef: '0219160 椅子瑜伽' },
  { id: 'wings', cats: ['seat', 'arm'], name: '展翅擴胸', tip: '雙手往兩旁打開到肩膀高，再放下來', need: '上半身和腰部入鏡', seated: true, met: 2.8, metRef: '0219160 椅子瑜伽' },
  // 以下標「頻道」的動作參考 YouTube「Duck Chen」頻道，改成坐著或扶椅子就能做的和緩版；強度取較保守的 2.8
  { id: 'openup', cats: ['seat', 'arm'], name: '舉手展臂', tip: '兩手舉高，往兩旁打開，再慢慢放下來', need: '上半身和腰部入鏡，兩邊留空間', seated: true, met: 2.8, metRef: '0219160 椅子瑜伽' },
  { id: 'sidebend', cats: ['seat', 'arm'], name: '體側伸展', tip: '兩手舉到頭上，身體慢慢往左、往右彎', need: '上半身和腰部入鏡，頭上留空間', seated: true, met: 2.8, metRef: '0219160 椅子瑜伽' },
  { id: 'kick', cats: ['seat', 'leg'], name: '坐姿伸腳', tip: '坐穩，左右腳輪流往前伸直，腳尖勾起來', need: '全身入鏡，兩隻腳都要看得到', seated: true, met: 2.8, metRef: '0219160 椅子瑜伽' },
  { id: 'sideleg', cats: ['leg', 'balance'], name: '扶椅側抬腿', tip: '站在椅子後面扶好椅背，一腳慢慢往旁邊抬', need: '全身入鏡，兩隻腳都要看得到', seated: false, met: 2.8, metRef: '0219160 椅子瑜伽' },
  { id: 'stand', cats: ['leg'], name: '椅子坐站', tip: '從椅子上站起來，再慢慢坐回去', need: '全身入鏡，側面拍最準', seated: false, met: 3.0, metRef: '0205160 深蹲（輕度）' },
  { id: 'march', cats: ['seat', 'leg'], name: '原地踏步', tip: '左右膝蓋輪流抬高，坐著也可以', need: '腰部到膝蓋入鏡', seated: true, met: 3.5, metRef: '0211360 椅子運動' },
  { id: 'sway', cats: ['seat', 'balance', 'game'], name: '搖果樹', tip: '身體慢慢往左、往右傾，頭去碰兩邊的柑橘', need: '上半身和腰部入鏡', seated: true, game: true, met: 2.8, metRef: '0219160 椅子瑜伽' },
  { id: 'reach', cats: ['seat', 'arm', 'balance', 'game'], name: '打柑橘', tip: '伸手去碰畫面裡冒出來的柑橘，左右上下都有', need: '上半身入鏡，兩邊留出伸手的空間', seated: true, game: true, timed: 60, met: 2.8, metRef: '0219160 椅子瑜伽' },
  // 動腦：quiz 用手碰答案；think 一邊踏步一邊想（as：計數方式和哪個動作一樣）
  { id: 'quiz', cats: ['brain', 'seat', 'arm', 'game'], name: '動腦摘果', tip: '看題目，伸手去碰對的答案，停一下就摘到', need: '上半身入鏡，兩邊留出伸手的空間', seated: true, game: true, timed: 60, total: 8, met: 2.8, metRef: '0219160 椅子瑜伽' },
  { id: 'think', as: 'march', cats: ['brain', 'seat', 'leg'], name: '邊踏步邊想', tip: '一邊踏步，一邊想題目，把答案大聲說出來', need: '腰部到膝蓋入鏡', seated: true, timed: 60, total: 40, met: 3.5, metRef: '0211360 椅子運動' },
  // 體能小測驗：不放在動作清單裡，從首頁「體能小測驗」進去
  { id: 'chair30', as: 'stand', hide: true, test: true, cats: [], name: '30 秒坐站', tip: '雙手交叉放胸前，30 秒內站起來、坐下，做幾次都可以', need: '全身入鏡，側面拍最準', seated: false, timed: 30, met: 3.0, metRef: '0205160 深蹲（輕度）' },
  // 八段錦：八式照順序帶著做，每一式做完自動換下一式。強度取太極拳（椅子）2.8（八段錦實測約 2.8–3.1 MET，受試者為中年人）
  { id: 'brocade', cats: ['qigong', 'seat', 'arm', 'balance'], name: '八段錦', tip: '八式照順序跟著做，做完一式自動換下一式', need: '全身入鏡（坐著要看到膝蓋）', seated: true, guided: true, total: 35, met: 2.8, metRef: '0221160 太極拳（椅子）' },
  { id: 'shaolin', cats: ['qigong', 'seat', 'arm', 'balance'], name: '少林八段錦', tip: '另一套八式，後三式不一樣；做完一式自動換下一式', need: '全身入鏡（坐著要看到膝蓋）', seated: true, guided: true, total: 31, met: 2.8, metRef: '0221160 太極拳（椅子）' },
  { id: 'cloud', cats: ['seat', 'arm', 'qigong'], name: '雲手', tip: '兩手在胸前像撥雲一樣，慢慢往左、往右移', need: '上半身和腰部入鏡，兩邊留空間', seated: true, met: 2.8, metRef: '0221160 太極拳（椅子）' },
  // 養生功：站樁以「站穩幾秒」計，每 5 秒 1 顆；甩手以往前甩的次數計。兩者都取太極拳（椅子）2.8，較保守
  { id: 'zhuang', cats: ['seat', 'balance', 'qigong'], name: '抱球站樁', tip: '雙手在胸前抱一顆大柑橘，站穩不動、慢慢呼吸', need: '上半身入鏡，手肘要看得到', seated: true, hold: 5, unit: '顆', met: 2.8, metRef: '0221160 太極拳（椅子）' },
  { id: 'swing', cats: ['seat', 'arm', 'qigong'], name: '輕鬆甩手', tip: '兩手一起往前甩、再自然甩回來', need: '上半身和腰部入鏡', seated: true, met: 2.8, metRef: '0221160 太極拳（椅子）' },
];

// 分類：長輩依「怎麼做」或「練哪裡」挑動作
export const CATS = [
  { id: 'all', name: '全部' }, { id: 'seat', name: '坐著做' }, { id: 'arm', name: '手臂肩膀' },
  { id: 'leg', name: '腿部力量' }, { id: 'balance', name: '平衡' }, { id: 'qigong', name: '養生功' }, { id: 'brain', name: '動腦' }, { id: 'game', name: '小遊戲' },
];

// 八段錦八式（給長輩的和緩版：不蹲馬步、不低頭彎到腳、腳跟輕輕放下）
// kind 判斷方式；up 到位門檻；down 回到中間；alt 左右輪流
export const BROCADE = [
  { name: '兩手托天理三焦', kind: 'both', reps: 4, up: 125, down: 60, do: '兩手從身體前面慢慢往上托，托到頭頂上，再慢慢放下', cue: '兩手一起往上托' },
  { name: '左右開弓似射鵰', kind: 'bow', alt: true, reps: 4, up: 0.6, down: 0.4, do: '一手往旁邊推出去，另一手拉回胸前，像拉弓一樣，左右輪流', cue: '一手推出去，一手拉回胸前' },
  { name: '調理脾胃須單舉', kind: 'single', alt: true, reps: 4, up: 120, down: 65, do: '一手往上舉，一手在身體旁邊往下按，左右輪流', cue: '一手往上舉，一手往下按' },
  { name: '五勞七傷往後瞧', kind: 'turn', alt: true, reps: 4, up: 0.13, down: 0.06, do: '肩膀放鬆，頭慢慢轉向一邊往後看，再轉回來，左右輪流', cue: '頭慢慢轉向一邊，往後看' },
  { name: '搖頭擺尾去心火', kind: 'lean', alt: true, reps: 4, up: 0.13, down: 0.06, do: '兩手扶著大腿，上半身慢慢往一邊傾，再換另一邊，不用低頭', cue: '兩手扶大腿，身體慢慢往一邊傾' },
  { name: '兩手攀足固腎腰', kind: 'bend', reps: 4, up: 0.14, down: 0.06, do: '兩手順著大腿往下滑到膝蓋，身體稍微往前彎，再慢慢起來，頭不要低過腰', cue: '兩手滑到膝蓋，身體稍微往前彎' },
  { name: '攢拳怒目增氣力', kind: 'punch', alt: true, reps: 4, up: 0.62, down: 0.5, do: '兩手握拳放在腰邊，一拳慢慢往前推到胸口高，眼睛看前面，左右輪流', cue: '一拳往前推，一拳留在腰邊' },
  { name: '背後七顛百病消', kind: 'heel', reps: 7, up: 0.05, down: 0.02, do: '兩腳腳尖踩住，只把腳跟慢慢抬高，再輕輕放下，做七下。站著做要扶椅背；坐著做，膝蓋會自己跟著高一點點，不用抬腿', cue: '腳跟慢慢抬高，再輕輕放下',
    doSit: '坐著就好，腳尖踩在地上不要離開，只把兩腳的腳跟慢慢抬高，再輕輕放下，做七下，不用抬腿', cueSit: '腳尖踩住，只抬腳跟' },
];

// 少林八段錦（和緩版）：招式依 YouTube「Duck Chen」頻道「少林八段錦」。原版有弓步、彎腰到地，這裡改成不蹲、不低頭彎腰
// still：做完後靜靜呼吸幾秒才算這一式結束
export const SHAOLIN = [
  { name: '雙手托天理三焦', kind: 'both', reps: 4, up: 125, down: 60, do: '兩手從肚子前面慢慢往上托，托到頭頂上，停一下，再慢慢放下', cue: '兩手一起往上托' },
  { name: '左右開弓似射鵰', kind: 'bow', alt: true, reps: 4, up: 0.6, down: 0.4, do: '一手往旁邊推出去，另一手拉回胸前，像拉弓一樣，左右輪流', cue: '一手推出去，一手拉回胸前' },
  { name: '調理脾胃須單舉', kind: 'single', alt: true, reps: 4, up: 120, down: 65, do: '一手往上舉，一手在身體旁邊往下按，左右輪流', cue: '一手往上舉，一手往下按' },
  { name: '五癆七傷往後瞧', kind: 'diag', alt: true, reps: 4, up: 105, down: 60, do: '身體慢慢轉向一邊，一手往斜上方伸，另一手放在身體後面，眼睛看後面，左右輪流', cue: '一手往斜上方伸，眼睛看後面' },
  { name: '搖頭擺尾去心火', kind: 'lean', alt: true, reps: 4, up: 0.13, down: 0.06, do: '兩手扶著大腿，上半身慢慢往一邊傾，再換另一邊，不用低頭', cue: '兩手扶大腿，身體慢慢往一邊傾' },
  { name: '左右搖擺固腎腰', kind: 'lean', alt: true, reps: 4, up: 0.10, down: 0.05, do: '兩手叉腰，腰慢慢往左、往右擺，小小的就好', cue: '兩手叉腰，腰慢慢往一邊擺' },
  { name: '合十躬腰百病消', kind: 'pray', reps: 4, up: 1, down: 0, do: '兩手從兩旁往上，在頭頂合掌，慢慢收到胸前，輕輕點個頭，不用彎腰', cue: '兩手往上，在頭頂合掌' },
  { name: '心神合一須禪定', kind: 'both', reps: 3, up: 125, down: 60, still: 12, do: '兩手從兩旁往上畫一個大圓，再從身體前面慢慢按下來，做三次，最後兩手放在肚子上，靜靜呼吸', cue: '兩手往上畫大圓，再慢慢按下來' },
];
export const FORMS = { brocade: BROCADE, shaolin: SHAOLIN };

// 一直重複同一個動作的（不分式），判斷方式和八段錦共用
export const MOVES = {
  openup: { kind: 'openup', up: 1, down: 0, cue: '兩手舉高過頭' },
  sidebend: { kind: 'sidebend', alt: true, up: 0.15, down: 0.07, cue: '身體慢慢往一邊彎' },
  kick: { kind: 'kick', alt: true, up: 0.3, down: 0.14, cue: '一腳往前伸直，腳尖勾起來' },
  sideleg: { kind: 'sideleg', alt: true, up: 0.36, down: 0.18, cue: '扶好椅背，一腳慢慢往旁邊抬' },
  cloud: { kind: 'cloud', alt: true, up: 0.32, down: 0.12, cue: '兩手一起慢慢往一邊移' },
};

export const byId = id => EXERCISES.find(e => e.id === id) || EXERCISES[0];

// ---------- 今日身體狀況：哪些動作今天先避開 ----------
// 依動作用到哪裡分的，偏保守；不是醫療建議，正式使用前請物理治療師看過
export const BODY = [
  { id: 'low', name: '今天比較累' }, { id: 'knee', name: '保護膝蓋' }, { id: 'back', name: '保護下背' }, { id: 'shoulder', name: '保護肩膀' },
];
export const AVOID = {
  knee: ['stand', 'march', 'think', 'sideleg', 'kick', 'chair30'],
  back: ['sidebend', 'sway', 'stand', 'sideleg', 'cloud', 'chair30'],
  shoulder: ['arms', 'openup', 'wings', 'reach', 'sidebend'],
};
// 八段錦裡要跳過的式子（從 0 算）：下背避開傾身、前彎、轉身；肩膀避開手舉高、往旁邊推
const AVOID_FORMS = { brocade: { back: [4, 5], shoulder: [0, 1, 2] }, shaolin: { back: [3, 4, 5], shoulder: [0, 1, 2, 3, 6, 7] } };
const PARTS = ['knee', 'back', 'shoulder'];
export const avoidSet = (body = {}) => new Set(PARTS.filter(k => body[k]).flatMap(k => AVOID[k]));
export const skipForms = (exId, body = {}) => new Set(PARTS.filter(k => body[k]).flatMap(k => (AVOID_FORMS[exId] || {})[k] || []));

// 今天的課：課表（ex 動作、sec 秒數；沒有 ex 的是休息；八段錦做完才換下一段）。kind 是段落名稱，alt 是要避開時改做什麼
export const PLAN = [
  { ex: 'wings', sec: 40, kind: '暖身', alt: ['cloud', 'kick'] }, { ex: 'march', sec: 40, kind: '暖身', alt: ['openup', 'cloud'] },
  { ex: 'brocade' }, { name: '休息喝水', sec: 60 }, { ex: 'swing', sec: 90, more: true },
  { ex: 'sway', sec: 60, kind: '遊戲', alt: ['quiz'] }, { ex: 'reach', sec: 60, kind: '遊戲', alt: ['think', 'quiz'], more: true },
  { ex: 'zhuang', sec: 60, name: '收操：抱球深呼吸' },
];
// 第二個遊戲隔天輪流：打柑橘、動腦摘果。dayNo 是從某一天算起的第幾天（用當地日期），單數天做動腦摘果
export const dayNo = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
// 依身體狀況排課：要避開的換成別的動作，沒得換就跳過；比較累時少兩段（more），八段錦每式 4 下
export function planCourse(body = {}, day = 0) {
  const no = avoidSet(body), segs = [], swaps = [];
  for (const q of PLAN) {
    if (body.low && q.more) continue;
    if (!q.ex) { segs.push({ name: q.name, sec: q.sec }); continue; }
    let ex = q.ex;
    if (ex === 'reach' && day % 2 && !segs.some(s => s.ex === 'quiz')) ex = 'quiz';   // 前面已經換成動腦摘果時，照原本的打柑橘
    if (no.has(ex)) { ex = (q.alt || []).find(a => !no.has(a) && !segs.some(s => s.ex === a)); swaps.push({ from: q.ex, to: ex || '' }); if (!ex) continue; }
    const seg = { ex }; if (q.sec) seg.sec = q.sec;
    if (q.kind) seg.name = `${q.kind}：${byId(ex).name}`; else if (q.name) seg.name = q.name;
    if (ex === 'brocade' && body.low) seg.reps = 4;
    segs.push(seg);
  }
  return { segs, swaps };
}

// ---------- 動腦題 ----------
// 兩個答案選一個，答案都在 3 個字以內，電視上看得清楚
const PICK = [
  ['哪一個是水果？', '柑橘', '高麗菜'], ['哪一個是水果？', '草莓', '蘿蔔'], ['哪一個是蔬菜？', '空心菜', '西瓜'], ['哪一個是蔬菜？', '地瓜葉', '芭樂'],
  ['哪一個會飛？', '燕子', '水牛'], ['哪一個會飛？', '蝴蝶', '烏龜'], ['哪一個在水裡游？', '鯉魚', '公雞'], ['哪一個比較重？', '大象', '兔子'], ['哪一個跑得快？', '馬', '蝸牛'],
  ['下雨天要帶什麼？', '雨傘', '枕頭'], ['冬天睡覺要蓋什麼？', '棉被', '報紙'], ['夏天吹什麼？', '電風扇', '暖爐'], ['吃飯要用什麼？', '筷子', '剪刀'], ['喝茶要用什麼？', '茶杯', '梳子'],
  ['早上見面要說？', '早安', '晚安'], ['睡覺前要說？', '晚安', '早安'], ['過年要說？', '恭喜', '再見'], ['端午節吃什麼？', '粽子', '月餅'], ['中秋節吃什麼？', '月餅', '粽子'], ['元宵節吃什麼？', '湯圓', '粽子'],
  ['哪一個在苗栗？', '三義', '鹿港'], ['哪一個在苗栗？', '南庄', '淡水'], ['哪一個在苗栗？', '大湖', '墾丁'], ['苗栗大湖出名的是？', '草莓', '鳳梨'], ['苗栗公館出名的是？', '紅棗', '蓮霧'], ['苗栗三義出名的是？', '木雕', '陶瓷'],
  ['蜜蜂會做什麼？', '蜂蜜', '牛奶'], ['剪頭髮要去哪裡？', '理髮店', '菜市場'], ['寄信要去哪裡？', '郵局', '麵店'], ['一年有幾個月？', '12', '10'], ['一個星期有幾天？', '7', '5'],
];
// 紅配綠有人分不清楚，不放在同一題
const COLORS = [['黃色', '#ffd34f'], ['藍色', '#2f6fd0'], ['紅色', '#e5392f'], ['綠色', '#2f9a55']], CPAIR = [[0, 1], [1, 0], [0, 2], [2, 0], [1, 2], [2, 1], [1, 3], [3, 1], [0, 3], [3, 0]];
export function makeQuiz(rand = Math.random, used = new Set()) {
  const int = n => Math.floor(rand() * n), swap = rand() < 0.5;
  const mk = (kind, key, q, say, good, bad, col) => ({ kind, key, q, say, a: swap ? [bad, good] : [good, bad], ok: swap ? 1 : 0, ...(col ? { col: swap ? [col[1], col[0]] : col } : {}) });
  for (let k = 0; ; k++) {
    const r = rand(); let q;
    if (r < 0.22) { const a = 1 + int(9), b = 1 + int(9), d = 1 + int(2), v = a + b, w = v - d > 0 && rand() < 0.5 ? v - d : v + d; q = mk('calc', `${a}+${b}`, `${a} ＋ ${b} ＝ ？`, `${a}加${b}，等於多少？`, String(v), String(w)); }
    else if (r < 0.32) { const a = 5 + int(10), b = 1 + int(4), v = a - b, w = v + (rand() < 0.5 ? 1 : 2); q = mk('calc', `${a}-${b}`, `${a} － ${b} ＝ ？`, `${a}減${b}，等於多少？`, String(v), String(w)); }
    else if (r < 0.44) { const a = 10 + int(80), b = a + 1 + int(9), big = rand() < 0.5; q = mk('size', `${a}/${b}`, big ? '碰比較大的數字' : '碰比較小的數字', big ? '碰比較大的數字' : '碰比較小的數字', String(big ? b : a), String(big ? a : b)); }
    else if (r < 0.58) { const [g, b] = CPAIR[int(CPAIR.length)]; q = mk('color', `c${g}${b}`, `碰${COLORS[g][0]}的球`, `碰${COLORS[g][0]}的球`, '', '', [COLORS[g][1], COLORS[b][1]]); }
    else { const i = int(PICK.length), [t, g, b] = PICK[i]; q = mk('pick', `p${i}`, t, t, g, b); }
    if (!used.has(q.key) || k > 60) return q;
  }
}
// 邊踏步邊想：每 15 秒換一題，沒有對錯，說出來就好
export const THINK = ['水果', '青菜', '動物', '花', '苗栗的地名', '早餐吃的東西', '廚房裡的東西', '會飛的東西', '家人的名字', '老歌的歌名', '過年吃的菜', '交通工具', '客家菜', '小時候玩的遊戲', '紅色的東西', '圓的東西'];

// ---------- 這週的柑橘樹：大家一起動一動，幫樹澆水 ----------
export const TREE_GOAL = 20;
const STAGES = [[0, '種子'], [1, '發芽'], [5, '長葉子'], [10, '長高了'], [14, '開花'], [TREE_GOAL, '結果']];
// d：這週一共幾滴水。滿 20 滴收成一棵，再種下一棵
export function treeState(d) {
  const full = d > 0 && d % TREE_GOAL === 0, now = full ? TREE_GOAL : d % TREE_GOAL, i = STAGES.reduce((a, s, k) => (now >= s[0] ? k : a), 0), nx = STAGES[i + 1];
  return { now, stage: i, name: STAGES[i][1], next: nx ? nx[1] : '', need: nx ? nx[0] - now : 0, done: Math.floor(d / TREE_GOAL) };
}
export const dayStr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// 這週從星期一開始的七天
export function weekDays(now = new Date()) {
  const m = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7);
  return Array.from({ length: 7 }, (_, i) => dayStr(new Date(m.getFullYear(), m.getMonth(), m.getDate() + i)));
}

// 大卡 = MET60+ × 2.7 mL/kg/min × 體重(kg) × 分鐘 × 5 kcal/L ÷ 1000
export const kcal = (met, kg, seconds) => met * 2.7 * kg * (seconds / 60) / 200;

// 星星：有做就 1 顆，達六成 2 顆，達標 3 顆
export const stars = (reps, target) => reps <= 0 ? 0 : reps >= target ? 3 : reps >= target * 0.6 ? 2 : 1;

const VIS = 0.5;
const ok = p => !!p && (p.v === undefined || p.v >= VIS);
// 腿的點：在畫面裡就算可信度低一點也用（深色褲子、坐著時常偏低）
const okLeg = p => ok(p) || (!!p && p.v >= 0.3 && p.x > 0 && p.y > 0 && p.y < 1);
const P = (lm, i, ar) => lm[i] && { x: lm[i].x * ar, y: lm[i].y, v: lm[i].visibility };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
function angle(a, b, c) {
  const x1 = a.x - b.x, y1 = a.y - b.y, x2 = c.x - b.x, y2 = c.y - b.y;
  const d = Math.hypot(x1, y1) * Math.hypot(x2, y2);
  return d ? Math.acos(clamp((x1 * x2 + y1 * y2) / d, -1, 1)) * 180 / Math.PI : 0;
}

// up：到位門檻；down：回到起點的門檻；lo/hi：能量條範圍；minGap：兩下之間最少秒數
export const RULES = {
  arms: { up: 140, down: 55, lo: 30, hi: 150, minGap: 0.8 },
  wings: { up: 75, down: 35, lo: 20, hi: 85, minGap: 0.8 },
  stand: { up: 0.62, down: 0.40, lo: 0.30, hi: 0.72, minGap: 1.0 },
  march: { up: 0.17, down: 0.08, lo: 0.0, hi: 0.28, minGap: 0.35 },
  sway: { up: 0.22, down: 0, lo: 0, hi: 0.3, minGap: 0.5 },
  swing: { up: 0.30, down: 0.10, lo: -0.05, hi: 0.55, minGap: 0.6 },
  zhuang: { up: 1, down: 0, lo: 0, hi: 1, grace: 0.8 },
};
RULES.think = RULES.march; RULES.chair30 = RULES.stand;

// 個人化難度：試做時做到的最大幅度 × 85% 當門檻，但不低於下限、不高於原本門檻
export const FLOOR = { arms: 100, wings: 55, stand: 0.48, march: 0.11, think: 0.11, sway: 0.12, swing: 0.18 };   // 坐站測驗每個人標準要一樣，不調整門檻
export function personalUp(exId, peak) {
  const R = RULES[exId];
  if (!R || !(peak > R.lo)) return R ? R.up : null;
  return Math.max(FLOOR[exId], Math.min(R.up, R.lo + 0.85 * (peak - R.lo)));
}

// 搖果樹：肩膀中心相對髖部中心往左右偏多少（以軀幹長為單位，正負代表方向）
export function leanMetric(lm, ar) {
  const s = [11, 12].map(i => P(lm, i, ar)), h = [23, 24].map(i => P(lm, i, ar));
  if (!s.every(ok) || !h.every(ok)) return null;
  const sx = (s[0].x + s[1].x) / 2, sy = (s[0].y + s[1].y) / 2, hx = (h[0].x + h[1].x) / 2, hy = (h[0].y + h[1].y) / 2;
  const T = Math.hypot(sx - hx, sy - hy);
  return T ? (sx - hx) / T : null;
}

// 手臂：手腕-肩-髖 夾角（看得到的那側取平均）；看不到髖時，改用手腕高出肩膀幾個肩寬來換算
export function armMetric(lm, ar) {
  const vals = [];
  for (const [s, w, h] of [[11, 15, 23], [12, 16, 24]]) {
    const S = P(lm, s, ar), W = P(lm, w, ar), H = P(lm, h, ar);
    if (ok(S) && ok(W) && ok(H)) vals.push(angle(W, S, H));
  }
  if (vals.length) return mean(vals);
  const L = P(lm, 11, ar), R = P(lm, 12, ar);
  if (!ok(L) || !ok(R)) return null;
  const sw = dist(L, R) || 1e-6, ws = [];
  for (const [s, w] of [[L, P(lm, 15, ar)], [R, P(lm, 16, ar)]]) if (ok(w)) ws.push((s.y - w.y) / sw);
  return ws.length ? 90 + mean(ws) * 47 : null; // 手垂下≈20°，舉直≈160°
}

// 甩手：手腕比髖部高多少（以軀幹長為單位）。垂下≈0，甩到胸口≈0.5；看不到髖時用肩寬估
export function swingMetric(lm, ar) {
  const s = [11, 12].map(i => P(lm, i, ar));
  if (!s.every(ok)) return null;
  const h = [23, 24].map(i => P(lm, i, ar)), sy = (s[0].y + s[1].y) / 2;
  const T = h.every(ok) ? Math.hypot((s[0].x + s[1].x - h[0].x - h[1].x) / 2, sy - (h[0].y + h[1].y) / 2) : dist(s[0], s[1]) * 1.6;
  if (!T) return null;
  const base = h.every(ok) ? (h[0].y + h[1].y) / 2 : sy + T;
  const ws = [15, 16].map(i => P(lm, i, ar)).filter(ok).map(w => (base - w.y) / T);
  return ws.length ? Math.max(...ws) : null;
}

// 抱球站樁：兩手腕在胸前（肩膀到肚臍之間、不超出肩寬太多），手肘比手腕外側。回傳 0–1 的到位程度
export function hugMetric(lm, ar) {
  const s = [11, 12].map(i => P(lm, i, ar));
  if (!s.every(ok)) return null;
  const sw = dist(s[0], s[1]); if (!sw) return null;
  const h = [23, 24].map(i => P(lm, i, ar)), mx = (s[0].x + s[1].x) / 2, my = (s[0].y + s[1].y) / 2;
  const T = h.every(ok) ? Math.hypot(mx - (h[0].x + h[1].x) / 2, my - (h[0].y + h[1].y) / 2) : sw * 1.6;
  let score = 0, seen = 0;
  for (const [e, w] of [[13, 15], [14, 16]]) {
    const W = P(lm, w, ar), E = P(lm, e, ar);
    if (!ok(W)) continue;
    seen++;
    const hy = (W.y - my) / T, lat = Math.abs(W.x - mx) / sw;
    let q = (hy >= -0.15 && hy <= 0.8 ? 0.5 : 0) + (lat <= 0.85 ? 0.3 : 0);
    q += !ok(E) || Math.abs(E.x - mx) >= Math.abs(W.x - mx) - 0.05 * sw ? 0.2 : 0;
    score += q;
  }
  return seen === 2 ? score / 2 : seen ? Math.min(0.5, score) : null;
}

// 八段錦每一式的動作量：左右輪流的回傳正負值（正＝11 號那一側），其他回傳 0 以上
function brocadeMetric(kind, lm, ar, base, dt) {
  const L = P(lm, 11, ar), Rr = P(lm, 12, ar), lh = P(lm, 23, ar), rh = P(lm, 24, ar);
  if (!ok(L) || !ok(Rr) || !ok(lh) || !ok(rh)) return null;
  const mx = (L.x + Rr.x) / 2, my = (L.y + Rr.y) / 2, hy = (lh.y + rh.y) / 2, sw = dist(L, Rr);
  const T = Math.hypot(mx - (lh.x + rh.x) / 2, my - hy);
  if (!T || !sw) return null;
  const W = [P(lm, 15, ar), P(lm, 16, ar)], S = [L, Rr], H = [lh, rh];
  if (kind === 'both') return armMetric(lm, ar);
  if (kind === 'lean') return leanMetric(lm, ar);
  if (kind === 'turn') {
    const n = P(lm, 0, ar), e1 = P(lm, 7, ar), e2 = P(lm, 8, ar);
    // 耳朵轉過去會被擋住、可信度變低，但位置仍可用，所以不檢查
    return !ok(n) || !e1 || !e2 ? null : (n.x - (e1.x + e2.x) / 2) / sw;
  }
  if (kind === 'bend') {
    const r = T / sw;                                   // 往前彎時，正面看到的軀幹會變短
    base.v = base.v === null ? r : Math.max(r, base.v - 0.01 * dt);
    return Math.max(0, 1 - r / base.v);
  }
  if (kind === 'kick' || kind === 'sideleg') {
    const K = [P(lm, 25, ar), P(lm, 26, ar)], A = [P(lm, 27, ar), P(lm, 28, ar)];
    if (!A.every(okLeg)) return null;
    // 伸腳：從正面看，腳往前伸直時腳踝會升到膝蓋附近；抬膝蓋不算
    if (kind === 'kick') return !K.every(okLeg) ? null : ((A[1].y - K[1].y) - (A[0].y - K[0].y)) / T;
    // 側抬腿：腳踝往外離開髖部多遠；兩腳都張開（只是站開）不算
    const o = [lh, rh].map((h, i, a) => (A[i].x - h.x) * (Math.sign(h.x - a[1 - i].x) || 1) / T), i = o[0] >= o[1] ? 0 : 1;
    return Math.max(0, o[i] - Math.max(0, o[1 - i])) * (i ? -1 : 1);
  }
  if (kind === 'heel') {
    const k = [P(lm, 25, ar), P(lm, 26, ar)], tr = [my], g = standMetric(lm, ar);  // 站著：肩膀升高；坐著：兩邊膝蓋一起升高
    if (k.every(okLeg)) tr.push(Math.max(k[0].y, k[1].y));
    if (g !== null) { base.gap = base.gap === undefined ? g : base.gap + (g - base.gap) * (1 - Math.exp(-dt / 1)); base.sit = isSeated(base.gap, base.sit); }
    if (base.sit && tr.length < 2) return null;           // 坐著只看膝蓋，沒入鏡就請他往後退
    if (!base.y) { base.y = tr.slice(); base.sm = tr.slice(); base.T = T; }
    let best = 0;
    tr.forEach((y, i) => {
      if (base.y[i] === undefined) { base.y[i] = base.sm[i] = y; }
      base.sm[i] += (y - base.sm[i]) * (1 - Math.exp(-dt / 0.08));   // 依時間平滑，慢的裝置也不會漏數
      // 基準＝腳跟著地的高度：往下很快跟上，往上慢慢跟
      base.y[i] = base.sm[i] > base.y[i] ? base.sm[i] + (base.y[i] - base.sm[i]) * Math.exp(-dt / 0.07) : base.y[i] - 0.012 * base.T * dt;
      if (i || !base.sit) best = Math.max(best, (base.y[i] - base.sm[i]) / base.T);   // 坐著時挺胸、聳肩不算
    });
    base.high = base.sit && best > 0.26;                  // 整條腿都抬起來了：提醒只要抬腳跟
    return best;
  }
  // 以下要看兩隻手
  if (!W.every(ok)) return null;
  if (kind === 'sidebend') { base.up = (W[0].y + W[1].y) / 2 < my - 0.25 * T; return base.up ? leanMetric(lm, ar) : 0; }
  if (kind === 'cloud') return Math.min(W[0].y, W[1].y) < hy - 0.3 * T ? ((W[0].x + W[1].x) / 2 - mx) / T : 0;
  if (kind === 'openup' || kind === 'pray') {
    // 依順序做到才算 1 下，回傳現在做到第幾步
    const a = armMetric(lm, ar), high = W.every(w => w.y < my - 0.35 * T) && a >= 115;
    const tee = [0, 1].every(i => Math.abs(W[i].y - S[i].y) < 0.38 * T && (W[i].x - S[i].x) * (Math.sign(S[i].x - S[1 - i].x) || 1) > 0.45 * T);
    const palm = dist(W[0], W[1]) < 0.75 * sw && W.every(w => w.y > my - 0.15 * T && w.y < my + 0.7 * T);
    const steps = kind === 'pray' ? [high, palm] : [high, tee, a <= 55];
    base.step = base.step || 0;
    if (steps[base.step]) base.step++;
    const full = base.step >= steps.length;
    if (full) base.step = 0;
    return full ? 1 : base.step / steps.length;
  }
  const v = [0, 1].map(i => {
    const out = Math.sign(S[i].x - S[1 - i].x) || 1, ext = (W[i].x - S[i].x) * out / T, dy = (W[i].y - S[i].y) / T;
    if (kind === 'bow') return Math.abs(dy) < 0.4 ? Math.max(0, ext) : 0;
    if (kind === 'single' || kind === 'diag') return angle(W[i], S[i], H[i]);
    return ext < 0.6 && dy > -0.3 ? Math.max(0, (hy - W[i].y) / T) : 0;   // punch：拳頭高度（髖 0、肩 1），手往旁邊打開不算
  });
  const [up, lim] = { bow: [0, 0.5], single: [0, 75], diag: [0, 85], punch: [0, 0.5] }[kind], i = v[0] >= v[1] ? 0 : 1;
  // 另一隻手也抬起來就不算（例如兩手一起舉）
  return v[1 - i] > lim ? up : v[i] * (i ? -1 : 1);
}

function torso(lm, ar) {
  const s = [11, 12].map(i => P(lm, i, ar)).filter(ok), h = [23, 24].map(i => P(lm, i, ar)).filter(ok);
  if (!s.length || !h.length) return null;
  const c = a => ({ x: mean(a.map(p => p.x)), y: mean(a.map(p => p.y)) });
  return dist(c(s), c(h)) || null;
}

// 膝蓋比髖部低多少（以軀幹長為單位）。站直≈0.8–1，坐著≈0–0.3，正面、側面都適用
function legGap(lm, ar, h, k, t) {
  const H = P(lm, h, ar), K = P(lm, k, ar);
  return ok(H) && okLeg(K) ? (K.y - H.y) / t : null;
}
// 坐著還是站著：gap 是上面那個值平滑過的結果；prev 上次的判斷（避免在邊緣來回跳）
export const isSeated = (gap, prev) => (prev ? gap < 0.72 : gap < 0.62);
export function standMetric(lm, ar) {
  const t = torso(lm, ar); if (!t) return null;
  const g = [[23, 25], [24, 26]].map(([h, k]) => legGap(lm, ar, h, k, t)).filter(v => v !== null);
  return g.length ? mean(g) : null;
}

export function createCounter(exId, over = {}) {
  exId = byId(exId).as || exId;
  const R = { ...(RULES[exId] || RULES.arms), ...over };
  let count = 0, armed = false, phase = 'wait', sm = null, lastRep = -1e9;
  let active = 0, prevT = null, lost = 0, metric = 0, side = 0;
  const legs = [0, 1].map(() => ({ base: null, sm: null, up: false, last: -1e9, upFor: 0 }));

  function update(lm, t, ar = 1) {
    // lm：33 點（座標 0–1）；t：秒；ar：畫面寬/高
    const dt = prevT === null ? 0 : clamp(t - prevT, 0, 0.5);
    prevT = t;
    let rep = false, progress = 0, cue = null, visible = false;

    if (lm && lm.length) {
      if (exId === 'march') ({ rep, progress, cue, visible } = march(lm, t, ar, dt));
      else if (exId === 'sway') ({ rep, progress, cue, visible } = sway(lm, t, ar));
      else if (FORMS[exId] || MOVES[exId]) ({ rep, progress, cue, visible } = brocade(lm, t, ar, dt));
      else if (exId === 'zhuang') ({ rep, progress, cue, visible } = hold(lm, t, ar, dt));
      else ({ rep, progress, cue, visible } = single(lm, t, ar));
    }
    if (visible) lost = 0;
    else {
      lost += dt;
      if (lost > 1) cue = !lm || !lm.length ? '找不到人，請到畫面中間'
        : exId === 'kick' || exId === 'sideleg' ? '請讓兩隻腳都入鏡' : exId === 'stand' || FORMS[exId] ? '請讓全身入鏡（含膝蓋）' : exId === 'march' ? '往後退一點，讓膝蓋也入鏡' : exId === 'sway' ? '請讓腰部入鏡' : exId === 'zhuang' ? '請讓兩隻手和手肘入鏡' : '請讓手臂和腰部入鏡';
    }
    // 只在持續做動作時累計運動時間（距上一下 8 秒內）；站樁只算站穩的時間
    if (exId === 'zhuang') { if (phase === 'up') active += dt; }
    else if (count > 0 && t - lastRep < 8) active += dt;
    return { count, rep, progress, cue, visible, phase, active, metric, side, formCount, armed, step: base.step || 0 };
  }

  function single(lm, t, ar) {
    const m = exId === 'stand' ? standMetric(lm, ar) : exId === 'swing' ? swingMetric(lm, ar) : armMetric(lm, ar);
    if (m === null) return { visible: false, progress: 0 };
    sm = sm === null ? m : sm * 0.5 + m * 0.5;
    metric = sm;
    const progress = clamp((sm - R.lo) / (R.hi - R.lo));
    let rep = false, cue = null;
    if (sm <= R.down) { armed = true; phase = 'down'; }
    if (armed && sm >= R.up && t - lastRep >= R.minGap) {
      count++; lastRep = t; armed = false; phase = 'up'; rep = true;
    }
    if (!armed && phase === 'up' && sm < R.up) phase = 'back';
    const upP = (R.up - R.lo) / (R.hi - R.lo);
    if (phase === 'wait') cue = exId === 'stand' ? '先坐好在椅子上' : '先把手放下來';
    else if (armed && progress > 0.5 && progress < upP) cue = exId === 'stand' ? '再站直一點' : exId === 'arms' ? '手再舉高一點' : exId === 'swing' ? '往前甩高一點' : '再打開一點';
    else if (phase === 'back' && t - lastRep > 1.5) cue = exId === 'stand' ? '慢慢坐回去' : exId === 'swing' ? '手自然甩回來' : '慢慢放下來';
    return { visible: true, progress, rep, cue };
  }

  function march(lm, t, ar, dt) {
    const tr = torso(lm, ar);
    if (!tr) return { visible: false, progress: 0 };
    let seen = false, progress = 0, rep = false;
    [[23, 25], [24, 26]].forEach(([h, k], i) => {
      const g = legGap(lm, ar, h, k, tr), L = legs[i];
      if (g === null) return;
      seen = true;
      L.sm = L.sm === null ? g : L.sm * 0.5 + g * 0.5;
      if (L.base === null) L.base = L.sm;
      // 基準＝腳放下時的位置：往下很快追上，往上慢慢退
      L.base = L.sm > L.base ? L.base * 0.6 + L.sm * 0.4 : L.base - 0.04 * dt;
      const lift = L.base - L.sm;
      metric = Math.max(metric * 0.98, lift);
      progress = Math.max(progress, clamp((lift - R.lo) / (R.hi - R.lo)));
      if (L.up) {
        L.upFor += dt;
        // 抬著超過 3 秒多半是換了姿勢（例如坐下），重設基準
        if (lift <= R.down || L.upFor > 3) { L.up = false; if (L.upFor > 3) L.base = L.sm; }
      } else if (lift >= R.up && t - L.last >= R.minGap) {
        L.up = true; L.upFor = 0; L.last = t; count++; lastRep = t; rep = true;
      }
    });
    if (!seen) return { visible: false, progress: 0 };
    phase = legs.some(l => l.up) ? 'up' : 'down';
    return { visible: true, progress, rep, cue: count === 0 && progress < 0.3 ? '膝蓋輪流抬高' : null };
  }

  // 抱球站樁：到位就累計秒數，每滿 R.step 秒摘 1 顆；短暫跑掉（grace 秒內）不中斷
  let held = 0, off = 0, still = null;
  function hold(lm, t, ar, dt) {
    const q = hugMetric(lm, ar);
    if (q === null) return { visible: false, progress: 0 };
    sm = sm === null ? q : sm * 0.6 + q * 0.4;
    metric = sm;
    const step = byId(exId).hold || 5;
    const inPose = sm >= 0.85;
    off = inPose ? 0 : off + dt;
    let rep = false, cue = null;
    if (inPose || (phase === 'up' && off < R.grace)) {
      phase = 'up';
      held += dt;
      if (held >= step) { held -= step; count++; lastRep = t; rep = true; }
      // 身體晃動：肩膀中點移動的速度
      const s = [11, 12].map(i => P(lm, i, ar));
      const c = { x: (s[0].x + s[1].x) / 2, y: (s[0].y + s[1].y) / 2 }, sw = dist(s[0], s[1]) || 1;
      const v = still && dt ? dist(c, still) / sw / dt : 0;
      still = c;
      cue = v > 0.6 ? '身體放鬆，慢慢站穩' : `站穩，慢慢呼吸…還有 ${Math.max(1, Math.ceil(step - held))} 秒`;
    } else {
      phase = count ? 'back' : 'wait'; held = 0; still = null;
      cue = '雙手在胸前抱球，手肘往外撐開';
    }
    return { visible: true, progress: clamp(held / step), rep, cue };
  }

  // 八段錦：form 是現在第幾式，由畫面流程呼叫 setForm 換式；每一式最多數到該式的次數
  let form = 0, formReps = 0, formCount = 0, fArmed = true, base = { v: null, y: null };
  function setForm(i, reps = 0) { form = i; formReps = reps; formCount = 0; fArmed = true; sm = null; side = 0; base = { v: null, y: null }; phase = 'wait'; }
  function brocade(lm, t, ar, dt) {
    const F = FORMS[exId] ? FORMS[exId][form] : MOVES[exId], reps = formReps || F.reps || Infinity, seq = F.kind === 'openup' || F.kind === 'pray';
    const m = brocadeMetric(F.kind, lm, ar, base, dt);
    if (m === null) return { visible: false, progress: 0 };
    if (seq) {
      const rep = m === 1 && formCount < reps && t - lastRep >= 0.8;
      if (rep) { count++; formCount++; lastRep = t; }
      phase = rep ? 'up' : 'down'; metric = m;
      return { visible: true, progress: rep ? 1 : m, rep, cue: F.kind === 'pray' ? ['兩手往上，在頭頂合掌', '合掌慢慢收到胸前'][base.step] : ['兩手舉高過頭', '兩手往兩旁打開', '慢慢放下來'][base.step] };
    }
    sm = sm === null || F.kind === 'heel' ? m : sm * 0.5 + m * 0.5;   // 腳跟的數值已經平滑過
    metric = Math.abs(sm);
    const progress = clamp(metric / F.up), dir = F.alt ? Math.sign(sm) : 1, done = formCount >= reps;
    let rep = false;
    if (metric <= F.down) { fArmed = true; phase = 'down'; }
    // 換到另一邊，或回到中間再做一次都算（只有一邊方便動的長輩也做得到）
    if (!done && metric >= F.up && (fArmed || (F.alt && dir !== side)) && t - lastRep >= 0.8) {
      fArmed = false; side = dir; count++; formCount++; lastRep = t; rep = true; phase = 'up';
    }
    const cue = F.kind === 'sidebend' && !base.up ? '兩手先舉到頭上' : F.alt && formCount > 0 && formCount < reps && metric <= F.down ? '換另一邊' : base.high ? '腳尖踩著地就好，不用抬腿' : base.sit && F.cueSit ? F.cueSit : F.cue;
    return { visible: true, progress, rep, cue };
  }

  // 左右傾：傾到一邊超過門檻算 1 下，要傾到另一邊才算下一下
  function sway(lm, t, ar) {
    const m = leanMetric(lm, ar);
    if (m === null) return { visible: false, progress: 0 };
    sm = sm === null ? m : sm * 0.5 + m * 0.5;
    metric = Math.abs(sm);
    const progress = clamp((metric - R.lo) / (R.hi - R.lo));
    let rep = false;
    const dir = sm >= R.up ? 1 : sm <= -R.up ? -1 : 0;
    if (dir && dir !== side && t - lastRep >= R.minGap) { side = dir; count++; lastRep = t; rep = true; }
    phase = dir ? 'up' : 'down';
    return { visible: true, progress, rep, cue: count === 0 && progress < 0.4 ? '身體慢慢往一邊傾' : count > 0 && !dir && t - lastRep > 2 ? '換另一邊' : null };
  }

  return { update, setForm, get count() { return count; }, get active() { return active; } };
}

// ---------- 熱量換算成食物 ----------
// 依衛福部國民健康署「食物代換表」一份的熱量：全穀雜糧類 70 大卡、水果類 60 大卡
export const FOODS = [
  { id: 'tomato', name: '小番茄', u: '顆', kcal: 60 / 22 },   // 水果 1 份 = 聖女番茄 220 公克，約 20–23 顆
  { id: 'grape', name: '葡萄', u: '顆', kcal: 60 / 13 },      // 水果 1 份 = 葡萄 13 顆
  { id: 'cracker', name: '蘇打餅乾', u: '片', kcal: 70 / 3 }, // 全穀雜糧 1 份 = 小蘇打餅乾 3 片
  { id: 'orange', name: '柑橘', u: '個', kcal: 60 },          // 水果 1 份 = 柑橘 1 個（190 公克）
  { id: 'toast', name: '吐司', u: '片', kcal: 70 },           // 全穀雜糧 1 份 = 白吐司 30 公克（薄片 1 片）
  { id: 'rice', name: '白飯', u: '碗', kcal: 280 },           // 全穀雜糧 1 份 = 白飯 1/4 碗
];

// 份量寫成長輩好讀的說法：1/3、半、2 顆半、12 顆
export function qty(n, u) {
  if (n >= 10) return `${Math.round(n)} ${u}`;
  const h = Math.round(n * 2) / 2;
  if (h >= 1) return Number.isInteger(h) ? `${h} ${u}` : `${Math.floor(h)} ${u}半`;
  if (n < 0.2) return `不到 1/4 ${u}`;
  const fr = [[1 / 4, '1/4 '], [1 / 3, '1/3 '], [1 / 2, '半'], [2 / 3, '2/3 '], [3 / 4, '3/4 ']];
  return fr.reduce((b, f) => (Math.abs(f[0] - n) < Math.abs(b[0] - n) ? f : b))[1] + u;
}

// 主要換算：數量至少約 1 份的食物裡，挑份量最大的；另附吐司當比較
export function foodFor(k) {
  let f = FOODS[0];
  for (const x of FOODS) if (k / x.kcal >= 0.9) f = x;
  const toast = FOODS.find(x => x.id === 'toast');
  return {
    food: f, n: k / f.kcal, text: `${qty(k / f.kcal, f.u)}${f.name}`,
    bread: f.id === 'toast' || k / toast.kcal < 0.2 ? '' : `${qty(k / toast.kcal, toast.u)}${toast.name}`,
  };
}
