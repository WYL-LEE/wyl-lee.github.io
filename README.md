# Somewhere in Berlin

我的交換生活紀錄：攝影、旅行、插圖。
Photos, trips and drawings from my exchange year in Berlin.

## 資料夾說明
- `index.html`：網站首頁（版面結構）
- `assets/css/style.css`：樣式（顏色、字體、卡片外觀）
- `assets/js/data.js`：**內容區**，換照片、標題、插圖都改這裡
- `assets/js/main.js`：功能（切換語言、換頁、放大照片）
- `images/`：photo 攝影、trip 旅行封面、art 插圖、decor 首頁裝飾
- `trips/`：每趟旅行的遊記頁面


## 自行更新網站

在 GitHub 開啟檔案，按鉛筆編輯，完成後按 Commit changes。

- 交換筆記：exchange/ 七個 .md 檔案，支援純文字及 # 標題。
- 旅行：複製 trips/template.md 成 paris.md 等英文檔名，並在 trips/index.json 的陣列新增一筆：

```json
{"zh":"巴黎","en":"Paris","tag":"2026.05","src":"images/trip/paris/cover.jpg","href":"trips/article.html?post=paris","desc":{"zh":"巴黎旅行紀錄","en":"Paris trip"}}
```

遊記支援標題、文字及獨立圖片，例如 `![照片說明](/images/trip/paris/cover.jpg)`。布拉格原有 HTML 遊記保留。

- 柏林豪食：berlin/food.json，依照現有店家格式編輯 name、zh、en、src、map。
- 景點、隨手記、攝影、插圖：berlin/spots.json、berlin/notes.json、content/photo.json、content/art.json。每筆格式例如：

```json
{"zh":"照片名稱","en":"Photo title","tag":"Berlin","src":"images/berlin/example.jpg","desc":{"zh":"介紹","en":"Description"}}
```

- 關於我：content/about.md 和 content/about.en.md。
- 照片上傳 images 對應資料夾，注意大小寫與副檔名。JSON 每筆之間加逗號，最後一筆不加。提交後等待 GitHub Pages 部署。
