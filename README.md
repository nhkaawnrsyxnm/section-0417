# 《截面 0417》（Section 0417）

纯前端、零后端、零 Token 成本的跨网页叙事向 ARG 解谜原型。玩家通过在五个不同年代风格的拟真网页间切换、检索旧档、对比历史快照差异并回帖互动，揭开一段横跨 1958–2026 年的时空交错故事。

## 网页生态

- `/#/post/90421` — **百度贴吧 · 沧海吧**（求助主帖、原图滚轮缩放灯箱、楼中楼互动与跨标签页未读提醒）
- `/#/archive` — **Wayback Machine · 沧海市文献档案与报刊查询网**（Web Worker 本地 BM25 Top-5 检索、1999/2021 快照 `Changes` 字符级 Diff、1958 报纸中缝切片、可编辑 URL 地址栏）
- `/#/bbs1996` — **沧海热土 BBS（1996 Firebird 存档）**
- `/#/portal1998` — **沧海热线 96169（1998 邮电门户黄页）**
- `/#/mail` — **沧海电信 96169 公众免费邮局**（无短信时代 4 道密保核验、RFC 822 原始信头查看、IE 网页打印存根 PNG 导出）

## 核心前端机制

- **本地多字段加权 BM25 引擎（Web Worker）**：基于 `Intl.Segmenter('zh-CN', { granularity: 'word' })` 零词典分词、口语时刻/年份归一化与年代空搜防遍历。
- **语义平滑 Myers Diff**：对比 1999 缩微胶片初扫本与 2021 原件重扫本差异。
- **跨标签页实时同步**：`BroadcastChannel('section_0417_sync')` + `localStorage` 持久化。
- **三物理时钟偏序 DAG 校验**：保障叙事时间线唯一拓扑收敛。

## 本地运行与构建

```bash
npm install
npm run dev      # 启动本地开发服务
npm run verify   # 运行反 AI 文案/样式审计、BM25/Diff/DAG/密保单测
npm run build    # TypeScript 类型检查 + Vite 静态生产打包
```

产物输出至 `dist/`（采用 `HashRouter` + `base: './'`，可直接部署至 Vercel / GitHub Pages 等纯静态托管平台）。
