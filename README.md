# 友伴做伙 樂齡動一動｜AR 柑橘果園

擁有者：**台灣台青柑譜共好協會**（© 2026 版權所有）

給長輩用的 AR 實境互動運動遊戲。手機鏡頭畫面裡會出現跟著身體位置移動的柑橘，長輩舉手、展翅、從椅子站起來或抬膝踏步，就能把柑橘摘進果籃。畫面會自動數次數，並估算消耗的大卡。

## 功能

- 6 種玩法：舉手伸展、展翅擴胸、椅子坐站、原地踏步，以及小遊戲「搖果樹」（左右傾）和「打柑橘」（60 秒伸手摘）。
- 開始前先試做 10 秒，依每個人的動作幅度自動調整門檻（可在設定關閉）。
- 1–4 人同框一起玩，各自顏色、號碼和次數，全隊一起裝滿果籃。
- 背景音樂是瀏覽器即時合成的原創旋律，可在設定關閉。
- 苗栗果園之旅：每摘 25 顆柑橘前進一站，共 12 站，可一直繞圈。進度存在這台裝置的瀏覽器裡。
- 結束時可以拍大合照，做成成果卡分享到 LINE。
- 消耗熱量換算成食物（依國健署食物代換表）。

## 放到自己的網站（才能即時開相機）

1. 把整個資料夾（含 `wasm/`、`models/`）原封不動上傳到任何 **https** 靜態網站，例如 GitHub Pages、Netlify，或協會、學校的網站主機。
2. 用手機的 Chrome 或 Safari 打開 `index.html` 的網址，第一次會詢問相機權限，請按「允許」。
3. 網址一定要是 `https://`，瀏覽器才會讓網頁開相機。直接在電腦上點兩下 `index.html` 打不開，因為瀏覽器不讓本機檔案載入模型。

第一次開啟要下載約 20 MB（辨識引擎 13.8 MB＋動作模型 5.8 MB），之後瀏覽器會快取。建議在 Wi-Fi 下先開一次。

## 檔案

| 檔案 | 用途 |
|---|---|
| `index.html` | 畫面、AR 遊戲、語音、紀錄 |
| `logic.js` | 動作判斷門檻、次數計算、大卡換算（可單獨修改） |
| `vision_bundle.js`、`wasm/` | Google MediaPipe 姿勢辨識程式庫 |
| `models/pose_landmarker_lite.task` | 姿勢模型（BlazePose lite） |

## 可以調整的地方（logic.js）

- `RULES`：每個動作「算一下」的門檻。長輩關節活動度較小時，可降低 `up`（例如舉手 140° 改 125°）。
- `EXERCISES`：動作名稱、說明與 MET60+ 值。
- `FLOOR`：個人化門檻的下限，避免太容易。
- `index.html` 裡的 `STOPS`（果園之旅的站名與特色）和 `PER_STOP`（每站幾顆）。
- 大卡＝MET60+ × 2.7 × 體重(kg) × 分鐘 ÷ 200。MET60+ 取自 2024 Older Adult Compendium of Physical Activities（https://pacompendium.com/older-adult-compendium/），各動作取表中最接近的項目，是估算值。

## 隱私

影像辨識全部在手機上進行，影片與畫面不會上傳。MediaPipe 原本每 60 秒會把使用統計（效能與次數，不含影像）傳給 Google；本版已在 `vision_bundle.js` 關閉這項回傳（檔案開頭有註記）。運動紀錄只存在該支手機的瀏覽器裡。

## 第三方元件與授權

- 本程式（index.html、logic.js 與人物、介面設計）版權屬台灣台青柑譜共好協會。人物造型參考協會繪本的爺爺、奶奶。

- MediaPipe Tasks Vision 1.5.0，Apache License 2.0（`LICENSE-mediapipe.txt`、`NOTICE-mediapipe.txt`）。`vision_bundle.js` 已修改：關閉使用統計回傳，其餘未改動。
- 姿勢模型 pose_landmarker_lite（Google BlazePose），取自 npm 套件 @yosefsabag/mediapipe-pose 0.5.3 內附的檔案，內容為 Google 的 BlazePose 偵測器與 GHUM lite 關鍵點模型。

## 測試狀況

- 次數判斷以模擬骨架測過 34 種情況（含搖果樹、個人化門檻、食物換算）（正常次數、動作只做一半不算、站著不動不算、中途坐下最多誤算 2 下等）。
- 在無頭 Chrome 測過模型載入、即時相機流程與影片流程。
- **尚未用真人實測**。正式給長輩使用前，請先找幾位長輩試做，依實際情況調整 `RULES` 門檻。
