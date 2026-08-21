# 🌸百合资讯 · Lily News

> ###  它解决了菲尔兹奖得主提出的世纪难题
> *「有哪些优秀的百合同人作品？」—— 邓煜（2026菲尔兹奖得主）*
>
>  输入任意番名，AI 并行检索动画 / 漫画 / 实体书 / 动态 / 同人，
> AI 一键提炼黑体头条，词条首图 + 🔥 聚焦热链，玻璃拟态资讯页。
> **当前版本：v2.2.2**

<img width="1783" height="1118" alt="Screenshot_20260821204036" src="https://github.com/user-attachments/assets/7634c574-027b-464f-b33c-4447f78b70d7" />

---

##  为什么值得一试？

| 卖点 | 一句话安利 |
| --- | --- |
| 🏆 **菲奖级眼光** | 连菲尔兹奖得主都在用的百合资讯面板（邓煜认证：百合同好狂喜） |
| 🔎 **任意番名秒搜** | 输入作品名，AI 自动脑补中/日/英全部别名并**并行开搜** |
| 🤖 **AI 头条提炼** | 每个板块顶部 AI 精炼黑体头条：「全13话（更新中）」「单行本第8卷发售中」，一行时自动放大 |
| 🖼️ **词条首图** | 1:1 圆角缩略图异步加载，加载成功稳定保留，绝不闪退 |
| 🔥 **聚焦热链** | 自动锁定**热度最高且有图**的链接作大卡片，配图直接当全页玻璃背景 |
| 🕶️ **玻璃拟态 UI** | 半透明水玻璃卡片 + backdrop-blur，聚焦美图若隐若现，明暗主题自适应 |
| 🔵 **蓝V 认证标识** | 「动态」栏命中作者/制作组/官方账号的词条自动加 🔵V |
| ⏱️ **加载环 + 实时网速** | 搜索框内转圈圈 + KB/s / MB/s 实时网速，等待也有仪式感 |
| 💾 **结果缓存** | 打开页面不重复搜索，点「↻ 强制刷新」才重新联网 |
| 🛠️ **AI 可用工具** | 注册 `koin_research` 工具，对话里的 AI 也能一键调用同款检索管线 |

## 📺 五类资讯，一页看全

| 栏目 | 内容 |
| --- | --- |
| 📺 动画进度 | TV 动画更新到第几集 |
| 📖 漫画更新 | 网页版连载更新到第几话 |
| 📚 实体书 | 单行本出版到第几卷 |
| 📣 动态 | 作者 / 制作组 / 官方近一周动态 |
| 🎨 同人创作 | 近一周同人文 / 图 / 漫 |

##  技术架构

- **平台**：DSH 动态 Cordis 插件（Host + Client 双半段）
- **Host 端**（`host.js`）：
  - `harness.handle` 私有 RPC：`load` / `search` / `progress` / `images`
  - 并行搜索：`ctx.web.search` + `Promise.all`（每类 4–5 条查询全部并发）
  - AI 管线：`ctx.llm.stream` 调用当前默认模型（`reasoningEffort: 'low'` + 4096 tokens）生成查询计划与头条，鲁棒 JSON 提取（容忍尾随文本/截断）
  - 首图提取：`og:image` → `<img>` → markdown 图片，过滤 logo/icon/svg；`web.fetch` 优先，`shell` + `curl.exe`（`danger-full-access` 沙箱策略）兜底
  - 后台异步提取（全局 4 并发），Client 轮询实时补图
  - 热度统计：链接在全部查询中的出现次数 → 聚焦选取 + 聚焦重选（必须有图）
- **Client 端**（`client.js`）：
  - `conversation.view` 注册「百合资讯」标签页
  - React（无 JSX）+ `styles.insert` 玻璃拟态样式 + 主题变量（`--dsw-alias-*`）
  - 缩略图异步加载（`timer.timeout` 20s 超时，成功加载后取消计时器，不误隐藏）
  - 网速/图片轮询均用 `timer` 服务（动态环境禁用浏览器 timer 全局）

## 📂 文件清单

```
koin-lily-news/
├── README.md            ← 本文件（超好看的那个）
├── v2.2.2更新介绍.md     ← 版本更新说明
├── host.js              ← Host 半段源码（函数体）
└── client.js            ← Client 半段源码（函数体）
```

## ⚙️ 安装方法

### 🥇 方式一：让对方的 AI 装（推荐）

把本目录（或 `host.js` + `client.js`）交给对方，让对方的 DSH 助手执行：

1. 打开 DSH Web GUI，新建会话；
2. 把 `host.js`、`client.js` 的内容交给 AI，附上指令模板：

```
请用 cordis_define 创建一个动态插件（idPrefix 随意，如 "lily"）：
- code.host 的内容就是 host.js 的完整内容
- code.client 的内容就是 client.js 的完整内容
创建后用 cordis_run 运行它。
```

3. 首次运行需要授权：在 Run 卡片上点批准（审批策略为 never 时先临时切回 ask）；
4. 运行成功后，在会话标题栏点击 **「百合资讯」** 标签即可使用。

> 💡 对方会话需要的基础能力：`web`（搜索）、`llm` + `agentDefaultModel`（AI 提炼）、`shell` + `sandboxPolicy`（curl 抓图兜底）、`slots`（页面）、`timer`。均为标准 DSH 组件，开箱即用。

### ✋ 方式二：手动粘贴

DSH → 工具区调用 `cordis_define`，把 `host.js` 粘贴到 `code.host`、`client.js` 粘贴到 `code.client`，然后 `cordis_run`。

### 🧱 方式三：转正式插件（进阶，可选）

动态插件进程内临时，如需随 DSH 部署持久安装，可改造为正式 Cordis 插件包：
- Host 半段：`harness.handle` → 正式 Service 或 `ctx.on`/`ctx.provide`；
- Client 半段：`host.call` → 正式 Client RPC/事件，`styles.insert`/`slots.inject` → 正式 API；
- 打包 npm 包并加入部署的 `cordis.yml` / `cordis.patch.yml`。
> 动态插件 API（`harness`、`styles`、`host` builtin）与正式插件不同，需对应适配。

## 📌 使用提示

- 💾 **缓存**：打开页面展示上次结果（顶部琥珀色提示），不自动重搜；
- ↻ **刷新**：「↻ 强制刷新」强制重新联网检索；
- 🔎 **换番**：输入新番名回车即搜，AI 自动生成该作品别名查询计划；
- ⚠️ **数据说明**：内容来自公开网络搜索，AI 头条仅供参考，请以官方渠道为准。

## 🐛 已知限制

- 部分站点反爬（manhuagui、plex 等）抓图失败，词条保持纯文字；
- 部分搜索源混入同名词条（如「死了都要爱」歌曲），AI 头条会尽量甄别；
- 动态插件随进程重启消失，需重新 define/run（或方式三转正式插件持久化）。

---

## 开发者的碎碎念

> 每一次迭代都有你的反馈参与——感谢陪伴，继续一起为爱发电！⚡

---
*百合资讯 v2.2.2 · x1shang · 由 DSH 动态 Cordis 插件技术构建* 
