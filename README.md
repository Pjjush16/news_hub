# YAONET · 新闻聚合

把 56 个中英文 RSS 源和维基共享资源的每日图片，聚合成一个干净、可读、零服务器成本的新闻站。

**在线访问**：<https://news.yaonet.de5.net> · **RSS 订阅**：<https://news.yaonet.de5.net/feed.xml>

![License](https://img.shields.io/badge/license-AGPL--3.0-2d5a4a)
![Node](https://img.shields.io/badge/node-20-2d5a4a)
![Host](https://img.shields.io/badge/host-GitHub%20Actions%20%2B%20Pages-2d5a4a)

---

## 这是什么

一个没有后端、没有数据库、没有服务器的新闻聚合站。GitHub Actions 定时抓取 → 脚本清洗去重 → 生成静态文件 → GitHub Pages 直接分发。整个站点由三个静态文件驱动：`index.html`（界面）、`posts.json`（数据）、`feed.xml`（订阅）。

## 核心特性

- **源间平衡**：不按纯时间倒序堆砌，而是按源轮转取样，避免某个站一次批量发文就霸占整个首页
- **HTML 清洗**：用 `htmlparser2` 解析语法树而非正则，只取文本节点，能正确处理属性里的 `>`、未闭合标签和 `<script>` 残留
- **原子去重**：标题归一化 + 链接去掉查询串后比对，跨源同一事件只留一条
- **维基每日图片**：接入 Wikimedia 的 Picture of the Day，附完整署名与许可信息
- **阅读体验**：响应式布局、跟随系统深色模式、骨架屏、渐进加载「加载更多」
- **标准 RSS**：输出完整 `feed.xml`，可导入 Feedly、Inoreader、NetNewsWire 等任意阅读器
- **自带体检报告**：每次构建生成 `BUILD_REPORT.md`，记录每个源抓到多少条、耗时、失败原因

## 架构

```text
[ 56 个 RSS 源 ]        [ Wikimedia 每日图片 ]
        │                          │
        └────────────┬─────────────┘
                     ▼
        [ GitHub Actions · rss-builder.js ]
      解析 → 清洗 → 去重 → 排序 → 源间平衡 → 截断
                     │
    ┌────────────┬───┴────────┬──────────────────┐
    ▼            ▼            ▼                  ▼
posts.json   feed.xml      potd/          BUILD_REPORT.md
    │            │            │
    └────────────┴────────────┘
                 ▼
          [ GitHub Pages ]
                 │
       ┌─────────┴─────────┐
       ▼                   ▼
   浏览器              RSS 阅读器
```

## 目录结构

```text
├── .github/workflows/
│   └── main.yml              # 定时抓取任务（cron + 手动触发）
├── index.html                # 前端页面，纯 HTML/CSS/JS，无框架无构建
├── rss-builder.js            # 抓取与生成脚本（Node.js）
├── package.json              # 依赖：htmlparser2、he
├── posts.json                # [自动生成] 前端数据，300 条
├── feed.xml                  # [自动生成] RSS 2.0 订阅源
├── potd/                     # [自动生成] 维基每日图片，只保留当次
├── BUILD_REPORT.md           # [自动生成] 最近一次抓取报告
├── CNAME                     # GitHub Pages 自定义域名
└── LICENSE                   # AGPL-3.0
```

## 一条新闻是怎么进来的

1. **抓取**：并发请求 56 个源，单个源 15 秒超时，失败的源直接跳过，不影响整体
2. **解析**：`htmlparser2` 解析 XML，取标题、链接、描述、发布时间、分类
3. **清洗**：描述字段的 HTML 剥成纯文本，按码点安全截断，避免切断 Emoji 和组合字符
4. **去重**：标题去掉空白与标点后转小写，链接去掉 `?`/`#` 之后的部分，两者组合成 key 比对
5. **按时间排序**：全局按 `pubDate` 倒序
6. **源间平衡**：见下节
7. **截断**：取前 300 条写入 `posts.json` 和 `feed.xml`

### 为什么要源间平衡

原实现是纯时间倒序。问题出在**同时间戳的批量发布**：有的技术博客一次发 10 篇，`pubDate` 全是同一分钟，比其他所有源都新，于是这 10 条整块占满首页顶部——看起来像"整个站只有这一个来源"。

`balanceBySource()` 的做法：

- 按源分组，组内保持时间倒序
- **第一轮每个源各取最新 1 条**，第二轮取各源第 2 条，依次轮转
- 每轮内部再按时间倒序，既保证每个源都露脸，也不牺牲时效
- 单源设软上限 `cap = max(3, ceil(300 / 源数 × 2))`，防止抓取量极大的源在尾部占满

效果：首页前 8 条来自 8 个不同来源，单源最多出现 6 条。

## 维基每日图片

每天抓取 [Wikimedia](https://www.wikimedia.org/) 的 Picture of the Day，存两份：

| 用途 | 宽度 | 典型体积 |
|---|---|---|
| 页面展示（渐进加载） | 1280 px | ~165 KB |
| 点击查看原图 | 2048 px | ~1.5 MB |

原图动辄十几 MB，直接托管会拖死首屏，所以取的是缩略图。

**合规要求**：按 CC 协议展示 TASL 四要素——标题、**作者**、**来源**（链回 Commons 文件页）、**许可协议**（链回协议正文）。页面署名行、`posts.json` 的 `imageCredit` 字段、`feed.xml` 的 `<media:credit>` / `<media:copyright>` 三处都有。

`potd/` **每次构建清空重下**，仓库里始终只有当前这一张。下载失败时保留旧图，不会出现破图。

## 抓取报告

每次构建成功都会重写 `BUILD_REPORT.md`，仓库里只保留这一份最新版本。内容包括运行时间、总耗时、各源抓到多少条、经过平衡后入选多少条、单源耗时和失败原因。

想看哪个源挂了、哪个源产出异常，直接翻这个文件。

## 本地运行

需要 Node.js 18+。

```bash
npm install
node rss-builder.js        # 生成 posts.json / feed.xml / potd/ / BUILD_REPORT.md
python3 -m http.server 8000  # 预览，必须走 HTTP，file:// 会被 CORS 拦住
```

注意：`posts.json` 是 `fetch` 读取的，直接双击 `index.html` 打不开列表。

## 增删新闻源

编辑 `rss-builder.js` 顶部的 `FEEDS` 数组：

```javascript
const FEEDS = [
  { name: 'IT之家', url: 'https://www.ithome.com/rss/', category: '科技' },
  { name: '阮一峰的网络日志', url: 'https://www.ruanyifeng.com/blog/atom.xml', category: '开发' },
];
```

`category` 决定它在首页分类栏里的归属。当前分布：国际 17、科技 12、AI 7、财经 6、开发 6、科学 4、商业 3、新闻 1。

## 部署到自己的仓库

1. Fork 本仓库
2. `Settings → Actions → General → Workflow permissions` 选 **Read and write permissions**（否则 Action 无法提交生成的文件）
3. `Settings → Pages → Source` 选 **Deploy from a branch**，分支 `main`，目录 `/ (root)`
4. 在 `Actions` 页手动跑一次 `Update RSS Feed`
5. 绑定自定义域名的话，修改 `CNAME` 文件内容和 `index.html` 里的 favicon 绝对路径

## 关于更新频率

`main.yml` 里配的是每 30 分钟一次，但 **GitHub 对 `schedule` 有降频策略**，公开仓库的实际触发间隔通常是 2–3 小时。这是 GitHub 侧的调度行为，不是配置写错。300 条容量目前能覆盖约 10 小时的内容量，够用。

如果需要更准时，只能换成外部 cron 服务去调 `workflow_dispatch`。

## 设计取舍

**为什么不用 Cloudflare Workers？** 免费计划对单次请求有子请求数量上限，56 个源并发抓取会直接撞线报 `Too many subrequests`。Actions 单次任务可跑 6 分钟，抓上百个源都绰绰有余，而且完全不产生服务器成本。

**为什么不用正则洗 HTML？** RSS 返回的 HTML 非常脏。`<[^>]*>` 这类正则遇到 `<a title="a > b">` 就会截断，也拦不住 `<script>` 里的内容。走语法树是唯一可靠的做法。

**为什么图片要落到站内？** `upload.wikimedia.org` 在中国大陆直连不通，外链给读者的就是一张破图。

## 许可

代码以 [AGPL-3.0](LICENSE) 发布。

站内聚合的新闻标题、摘要及链接，版权归各来源媒体所有，本站仅作索引与摘要展示，点击标题可跳转原文。维基共享资源的图片遵循其各自的 CC 许可，具体协议与作者见每张图片下方的署名行。

---

*Powered by GitHub Actions & Pages.*
