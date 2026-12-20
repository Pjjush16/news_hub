const fs = require('fs');
const path = require('path');
const { Parser } = require('htmlparser2');
const he = require('he');

// ==================== 配置区 ====================
const FEEDS = [
  // —— 中文 · 科技/商业 ——
  { name: 'IT之家',       url: 'https://www.ithome.com/rss/',                    category: '科技' },
  { name: '少数派',       url: 'https://sspai.com/feed',                         category: '科技' },
  { name: 'Solidot',      url: 'https://www.solidot.org/index.rss',              category: '科技' },
  { name: '智东西',       url: 'https://zhidx.com/rss',                          category: '科技' },
  { name: '爱范儿',       url: 'https://www.ifanr.com/feed',                     category: '科技' },
  { name: 'cnBeta',       url: 'https://plink.anyfeeder.com/cnbeta',             category: '科技' },
  { name: '钛媒体',       url: 'https://www.tmtpost.com/rss',                    category: '商业' },
  { name: '虎嗅',         url: 'https://www.huxiu.com/rss/0.xml',                category: '商业' },
  { name: '界面新闻',     url: 'https://feedx.net/rss/jiemian.xml',              category: '商业' },
  { name: 'Odaily快讯',   url: 'https://rss.odaily.news/rss/newsflash',          category: '财经' },
  { name: 'FT中文网',     url: 'https://www.ftchinese.com/rss/feed',             category: '财经' },
  { name: '量子位',       url: 'https://www.qbitai.com/feed',                    category: 'AI' },
  { name: '机器之心',     url: 'https://wechat2rss.xlab.app/feed/51e92aad2728acdd1fda7314be32b16639353001.xml', category: 'AI' },
  { name: '阮一峰',       url: 'https://www.ruanyifeng.com/blog/atom.xml',       category: '开发' },
  { name: '美团技术',     url: 'https://tech.meituan.com/feed',                  category: '开发' },
  { name: 'V2EX',         url: 'https://www.v2ex.com/index.xml',                 category: '开发' },
  { name: 'LinuxDo',      url: 'https://linux.do/latest.rss',                    category: '开发' },
  { name: '中国日报',     url: 'https://plink.anyfeeder.com/chinadaily/china',   category: '新闻' },
  { name: 'BBC 中文',     url: 'https://feeds.bbci.co.uk/zhongwen/simp/rss.xml', category: '国际' },
  { name: 'DW 中文',      url: 'https://rss.dw.com/rdf/rss-chi-all',             category: '国际' },
  { name: '纽约时报中文', url: 'https://cn.nytimes.com/rss/',                    category: '国际' },

  // —— 国际 · 科技/AI/科学 ——
  { name: 'Hacker News',  url: 'https://news.ycombinator.com/rss',               category: '开发' },
  { name: 'GitHub Blog',  url: 'https://github.blog/feed/',                      category: '开发' },
  { name: 'TechCrunch',   url: 'https://techcrunch.com/feed/',                   category: '科技' },
  { name: 'The Verge',    url: 'https://www.theverge.com/rss/index.xml',         category: '科技' },
  { name: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index',category: '科技' },
  { name: 'Wired',        url: 'https://www.wired.com/feed/rss',                 category: '科技' },
  { name: 'Engadget',     url: 'https://www.engadget.com/rss.xml',               category: '科技' },
  { name: 'MIT Tech Review', url: 'https://www.technologyreview.com/feed/',      category: '科技' },
  { name: 'OpenAI',       url: 'https://openai.com/news/rss.xml',                category: 'AI' },
  { name: 'Google AI',    url: 'https://blog.google/technology/ai/rss/',         category: 'AI' },
  { name: 'DeepMind',     url: 'https://deepmind.google/blog/rss.xml',           category: 'AI' },
  { name: 'Hugging Face', url: 'https://huggingface.co/blog/feed.xml',           category: 'AI' },
  { name: 'arXiv cs.AI',  url: 'https://export.arxiv.org/rss/cs.AI',                    category: 'AI' },
  { name: 'Nature',       url: 'https://www.nature.com/nature.rss',              category: '科学' },
  { name: 'ScienceDaily', url: 'https://www.sciencedaily.com/rss/all.xml',       category: '科学' },
  { name: 'Quanta',       url: 'https://www.quantamagazine.org/feed/',           category: '科学' },
  { name: 'Phys.org',     url: 'https://phys.org/rss-feed/',                     category: '科学' },

  // —— 国际 · 新闻/财经 ——
  { name: 'BBC World',    url: 'https://feeds.bbci.co.uk/news/world/rss.xml',    category: '国际' },
  { name: 'The Guardian', url: 'https://www.theguardian.com/world/rss',          category: '国际' },
  { name: 'Al Jazeera',   url: 'https://www.aljazeera.com/xml/rss/all.xml',      category: '国际' },
  { name: 'NYT World',    url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml', category: '国际' },
  { name: 'Washington Post', url: 'https://feeds.washingtonpost.com/rss/world',  category: '国际' },
  { name: 'DW English',   url: 'https://rss.dw.com/rdf/rss-en-all',              category: '国际' },
  { name: 'France 24',    url: 'https://www.france24.com/en/rss',                category: '国际' },
  { name: 'Sky News',     url: 'https://feeds.skynews.com/feeds/rss/world.xml',  category: '国际' },
  { name: 'Politico EU',  url: 'https://www.politico.eu/feed/',                  category: '国际' },
  { name: 'Euronews',     url: 'https://www.euronews.com/rss',                   category: '国际' },
  { name: 'SCMP',         url: 'https://www.scmp.com/rss/91/feed/',              category: '国际' },
  { name: 'CBC',          url: 'https://www.cbc.ca/webfeed/rss/rss-topstories',  category: '国际' },
  { name: 'ABC Australia',url: 'https://www.abc.net.au/news/feed/45910/rss.xml', category: '国际' },
  { name: 'RNZ',          url: 'https://www.rnz.co.nz/rss/news.xml',             category: '国际' },
  { name: 'CNBC',         url: 'https://www.cnbc.com/id/100003114/device/rss/rss.html', category: '财经' },
  { name: 'Bloomberg',    url: 'https://feeds.bloomberg.com/markets/news.rss',   category: '财经' },
  { name: 'FT',           url: 'https://www.ft.com/rss/home',                    category: '财经' },
  { name: 'Economist',    url: 'https://www.economist.com/the-world-this-week/rss.xml', category: '财经' },

];

const FETCH_TIMEOUT = 15000;
const MAX_ITEMS = 300;

// ==================== 核心：基于 htmlparser2 的纯文本提取 ====================
const SKIP_TAGS = new Set(['script', 'style', 'noscript', 'template', 'svg', 'math', 'iframe']);

function htmlToText(html) {
  if (html == null) return '';
  
  let input = String(html);
  // 启发式判断：如果原文没 HTML 标签但有转义标签，先解一层
  if (!/<[a-z!/]/i.test(input) && /&lt;[a-z!/]/i.test(input)) {
    input = he.decode(input);
  }

  let out = '';
  let skipDepth = 0;

  const parser = new Parser({
    onopentag(name) {
      if (SKIP_TAGS.has(name)) { skipDepth++; return; }
      if (skipDepth === 0) out += ' ';
    },
    ontext(t) {
      if (skipDepth === 0) out += t;
    },
    onclosetag(name) {
      if (SKIP_TAGS.has(name)) { if (skipDepth > 0) skipDepth--; return; }
      if (skipDepth === 0) out += ' ';
    },
    oncomment() {},                 // 丢弃注释
    onprocessinginstruction() {},   // 丢弃 <?xml ?>
  }, {
    decodeEntities: true,           // 内部用 entities 库解码
    lowerCaseTags: true,
    recognizeSelfClosing: true,
  });

  // 限制最大解析长度防止 DoS
  parser.write(input.slice(0, 200_000)); 
  parser.end();

  // 清理控制字符与零宽字符，合并空白
  return out
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u2028\u2029\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// 按码点安全截断（防止切坏 emoji）
function truncateByCodePoint(str, limit) {
  return [...str].slice(0, limit).join('');
}

// ==================== XML 标签提取 ====================
function extractTag(xml, tag) {
  const cdata = new RegExp(`<${tag}(?:\\s[^>]*)?>\\s*<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>\\s*</${tag}>`, 'i');
  let m = xml.match(cdata);
  if (m) return m[1].trim();
  const plain = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i');
  m = xml.match(plain);
  return m ? m[1].trim() : '';
}

function extractAtomLink(block) {
  for (const m of block.matchAll(/<link\b([^>]*?)\/?>/gi)) {
    const attrs = m[1];
    const href = /href=["']([^"']+)["']/i.exec(attrs);
    if (!href) continue;
    const rel = /rel=["']([^"']+)["']/i.exec(attrs);
    if (!rel || rel[1].toLowerCase() === 'alternate') return href[1];
  }
  return extractTag(block, 'link');
}

function toISO(dateStr) {
  if (!dateStr) return new Date().toISOString();
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

// 只给声明了 withImage 的源取图，避免全站数据被内联图片撑大
function extractImage(block) {
  const hay = he.decode(String(block || ''));
  const fix = (u) => (/^\/\//.test(u) ? 'https:' + u : u);
  const ok = (u) => /^https?:\/\//i.test(fix(u)) ? fix(u) : '';

  const img = /<img\b[^>]*\bsrc=["']([^"']+)["']/i.exec(hay);
  if (img) { const u = ok(img[1]); if (u) return u; }

  const media = /<media:content\b[^>]*\burl=["']([^"']+)["']/i.exec(hay);
  if (media) { const u = ok(media[1]); if (u) return u; }

  const enclosure = /<enclosure\b[^>]*\burl=["']([^"']+)["']/i.exec(hay);
  if (enclosure && /image/i.test(enclosure[0])) { const u = ok(enclosure[1]); if (u) return u; }

  return '';
}

function parseItems(xml, feed) {
  const items = [];
  const push = (rawTitle, link, rawDesc, pub, block) => {
    if (!rawTitle || !link) return;
    
    // 统一应用 htmlToText 和码点截断
    const title = truncateByCodePoint(htmlToText(rawTitle), 100);
    const description = truncateByCodePoint(htmlToText(rawDesc), 300);

    if (!title) return;
    
    const item = { 
      title, 
      link, 
      description, 
      pubDate: toISO(pub), 
      source: feed.name, 
      category: feed.category 
    };
    if (feed.withImage) {
      const image = extractImage(block);
      if (image) item.image = image;
    }
    items.push(item);
  };

  for (const m of xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)) {
    const b = m[0];
    push(
      extractTag(b, 'title'), 
      extractTag(b, 'link') || (/<link[^>]*href=["']([^"']+)["']/i.exec(b)?.[1] ?? ''), 
      extractTag(b, 'description') || extractTag(b, 'content:encoded'), 
      extractTag(b, 'pubDate') || extractTag(b, 'dc:date'),
      b
    );
  }

  for (const m of xml.matchAll(/<entry[\s>][\s\S]*?<\/entry>/gi)) {
    const b = m[0];
    push(
      extractTag(b, 'title'), 
      extractAtomLink(b), 
      extractTag(b, 'summary') || extractTag(b, 'content'), 
      extractTag(b, 'updated') || extractTag(b, 'published'),
      b
    );
  }
  return items;
}

// ==================== 抓取与生成 ====================
async function fetchFeed(feed) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT);
  try {
    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36' }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    return parseItems(xml, feed);
  } finally {
    clearTimeout(timer);
  }
}

// 单一源集中更新（某站一次推 10 篇）会把首页整段刷成同一个来源。
// 按源轮转取样：第一轮每源各取最新 1 条，其后依次取第 2、第 3 条，
// 轮内仍按时间倒序，既保证每个源都露脸，也不丢时效。
function balanceBySource(items, maxItems) {
  const groups = new Map();
  for (const it of items) {
    if (!groups.has(it.source)) groups.set(it.source, []);
    groups.get(it.source).push(it);
  }
  const sources = [...groups.keys()];

  // 单源上限取平均配额的 2 倍，避免长尾大源把尾部占满
  const cap = Math.max(3, Math.ceil((maxItems / Math.max(1, sources.length)) * 2));
  for (const src of sources) {
    const list = groups.get(src);
    if (list.length > cap) groups.set(src, list.slice(0, cap));
  }

  const out = [];
  let round = 0;
  let guard = 0;
  while (out.length < maxItems && guard++ < 400) {
    const batch = [];
    for (const src of sources) {
      const list = groups.get(src);
      if (round < list.length) batch.push(list[round]);
    }
    if (!batch.length) break;
    batch.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
    for (const it of batch) {
      if (out.length >= maxItems) break;
      out.push(it);
    }
    round++;
  }
  return out;
}

// 维基每日图片：FeaturedFeeds 的 RSS 端点在共享 IP 上频繁 429，
// 改用官方 API 网关，并按维基要求带上可识别的 UA。
const WIKI_UA = 'YAONET-NewsHub/1.0 (+https://news.yaonet.de5.net)';
const WIKI_POTD = { name: '维基每日图片', category: '图片' };

async function fetchWikiPotd() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const api = `https://api.wikimedia.org/feed/v1/wikipedia/zh/featured/${y}/${m}/${d}`;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(api, {
        headers: { 'User-Agent': WIKI_UA, 'Accept': 'application/json' },
        signal: AbortSignal.timeout(FETCH_TIMEOUT),
      });
      if (res.status === 429 || res.status === 503) {
        await new Promise(r => setTimeout(r, 3000 * (attempt + 1)));
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const pic = json && json.image;
      if (!pic) return [];
      // Special:FilePath?width= 直接拿指定宽度的缩略图，
      // 原图动辄十几 MB，用它当头条会把首屏拖死
      const fileName = String(pic.title || '').replace(/^File:/i, '');
      const thumb = (w) => fileName
        ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=${w}`
        : '';
      const src = thumb(1280) || ((pic.thumbnail && pic.thumbnail.source) || '');
      if (!src) return [];

      // 维基的 upload.wikimedia.org 在国内直连不通，图片必须落到同域，
      // 否则读者看到的是一张破图。下载到 potd/，posts.json 里写相对路径。
      const dir = path.join(process.cwd(), 'potd');
      fs.mkdirSync(dir, { recursive: true });
      const ext = ((/\.(jpe?g|png|webp|gif)$/i.exec(new URL(src).pathname) || [])[1] || 'jpg').toLowerCase();
      const grab = async (url) => {
        const r = await fetch(url, { headers: { 'User-Agent': WIKI_UA }, signal: AbortSignal.timeout(30000) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return Buffer.from(await r.arrayBuffer());
      };

      let localSrc = src;
      let localFull = '';
      try {
        const file = `${y}-${m}-${d}.${ext}`;
        const hd = `${y}-${m}-${d}-full.${ext}`;

        // 先把两张都下到内存，成功之后才动磁盘：
        // 中途失败时旧图原样保留，头条不会变成破图。
        const small = await grab(src);
        let big = null;
        try { big = await grab(thumb(2048) || src); } catch (e) { big = null; }

        // 仓库里只留当次这一张：每次构建先清空 potd/，再写入本次下载结果
        for (const f of fs.readdirSync(dir)) {
          try { fs.unlinkSync(path.join(dir, f)); } catch (e) {}
        }
        fs.writeFileSync(path.join(dir, file), small);
        localSrc = `/potd/${file}`;
        if (big) {
          fs.writeFileSync(path.join(dir, hd), big);
          localFull = `/potd/${hd}`;
        } else {
          localFull = localSrc;
        }
      } catch (e) {
        console.log(`⚠️ 每日图片落地失败，退回外链: ${e.message}`);
      }

      // 合规：维基内容必须标明作者、许可协议，并链回原始文件页
      const flat = (v) => htmlToText(typeof v === 'string' ? v : (v && (v.text || v.html)) || '');
      const lic = pic.license || {};
      const imageCredit = {
        author: truncateByCodePoint(flat(pic.artist) || flat(pic.credit) || '维基共享资源', 80),
        license: truncateByCodePoint(flat(lic.type) || flat(lic.title) || '', 40),
        licenseUrl: lic.url || '',
        filePage: pic.file_page || '',
      };

      // API 返回的是 "File:xxx.jpg" 这种文件名，处理成可读标题
      const rawTitle = String((pic.title || '')).replace(/^File:/i, '').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/_/g, ' ').trim();
      return [{
        title: truncateByCodePoint(rawTitle || '维基每日图片', 100),
        link: pic.file_page || 'https://commons.wikimedia.org/wiki/Special:MediaSearch',
        description: truncateByCodePoint(htmlToText((pic.description && pic.description.text) || ''), 300),
        pubDate: now.toISOString(),
        source: WIKI_POTD.name,
        category: WIKI_POTD.category,
        image: localSrc,
        imageFull: localFull || localSrc,
        imageCredit,
      }];
    } catch (e) {
      if (attempt === 2) { console.log(`❌ ${WIKI_POTD.name}: ${e.message}`); return []; }
      await new Promise(r => setTimeout(r, 2000));
    }
  }
  return [];
}

// 抓取报告：每次构建覆盖写入，只留最近一次，方便回看各源到底拿到多少条
const LOG_NAME = 'BUILD_REPORT.md';

function writeReport({ startedAt, tookMs, stats, wiki, rawCount, dedupedCount, finalItems, picked }) {
  const fmt = (d) => new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).format(d);

  const allSources = [...stats, wiki];
  const total = allSources.length;
  const failCount = allSources.filter(s => s.error).length;
  const okCount = allSources.filter(s => !s.error && s.count > 0).length;
  const emptyCount = total - okCount - failCount;
  const cell = (v) => String(v == null ? '' : v).replace(/\|/g, '\\|');

  const rows = [...stats]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh'))
    .map((s, i) => `| ${i + 1} | ${cell(s.name)} | ${cell(s.category)} | ${s.count} | ${picked.get(s.name) || 0} | ${s.ms} | ${s.error ? '❌ 失败' : (s.count ? '✅ 正常' : '⚠️ 空')} |`)
    .join('\n');

  const wikiRow = `| ${stats.length + 1} | ${cell(wiki.name)} | ${cell(wiki.category)} | ${wiki.count} | ${picked.get(wiki.name) || 0} | ${wiki.ms} | ${wiki.error ? '❌ 失败' : (wiki.count ? '✅ 正常' : '⚠️ 空')} |`;

  const failures = [...stats, wiki].filter(s => s.error);
  const failBlock = failures.length
    ? `| 来源 | 错误 |\n|---|---|\n${failures.map(s => `| ${cell(s.name)} | ${cell(s.error)} |`).join('\n')}`
    : '本次没有失败的源。';

  const md = `# 抓取报告

> 本文件由 \`rss-builder.js\` 在每次构建后覆盖写入，仓库中**始终只有这一份**，记录最近一次运行结果；不参与站点构建。

- **运行时间**：${fmt(startedAt)}（UTC+8）
- **抓取耗时**：${(tookMs / 1000).toFixed(1)} 秒
- **源数量**：${total} 个（成功 ${okCount}，失败 ${failCount}，空 ${emptyCount}）
- **条目流水**：抓取 ${rawCount} 条 → 去重后 ${dedupedCount} 条 → 输出 ${finalItems.length} 条

## 各源明细

按抓取条数降序。「入选」是经过源间平衡后真正进入 \`posts.json\` 的条数。

| # | 来源 | 分类 | 抓取 | 入选 | 耗时(ms) | 状态 |
|---:|---|---|---:|---:|---:|---|
${rows}
${wikiRow}

## 失败源

${failBlock}
`;

  // 仓库里只留最新一份报告：清掉历史遗留的同名变体（如 BUILD_REPORT-2026-12-19.md）
  for (const f of fs.readdirSync(process.cwd())) {
    if (f === LOG_NAME) continue;
    if (!/^BUILD_REPORT.*\.md$/i.test(f)) continue;
    try {
      const fp = path.join(process.cwd(), f);
      if (fs.statSync(fp).isFile()) fs.unlinkSync(fp);
    } catch (e) {}
  }

  fs.writeFileSync(LOG_NAME, md);
  console.log(`📄 已生成 ${LOG_NAME}`);
}

async function build() {
  const startedAt = new Date();
  const t0 = Date.now();
  console.log(`开始抓取 ${FEEDS.length} 个源...`);

  // 包一层计时，报告里要写每个源花了多久
  const timed = async (fn) => {
    const s = Date.now();
    try {
      return { v: await fn(), ms: Date.now() - s };
    } catch (e) {
      e.ms = Date.now() - s;
      throw e;
    }
  };

  const [results, wikiRes] = await Promise.all([
    Promise.allSettled(FEEDS.map(f => timed(() => fetchFeed(f)))),
    timed(() => fetchWikiPotd()),
  ]);
  const all = [];

  results.forEach((r, i) => {
    if (r.status === 'fulfilled') {
      console.log(`✅ ${FEEDS[i].name}: ${r.value.v.length} 条`);
      all.push(...r.value.v);
    } else {
      console.log(`❌ ${FEEDS[i].name}: ${r.reason}`);
    }
  });

  const wikiItems = wikiRes.v || [];
  if (wikiItems.length) {
    console.log(`✅ ${WIKI_POTD.name}: ${wikiItems.length} 条`);
    all.push(...wikiItems);
  }

  const stats = FEEDS.map((f, i) => {
    const r = results[i];
    const ok = r.status === 'fulfilled';
    return {
      name: f.name,
      category: f.category || '',
      count: ok ? r.value.v.length : 0,
      ms: ok ? r.value.ms : ((r.reason && r.reason.ms) || 0),
      error: ok ? '' : String((r.reason && r.reason.message) || r.reason || '未知错误'),
    };
  });

  const wiki = {
    name: WIKI_POTD.name,
    category: WIKI_POTD.category,
    count: wikiItems.length,
    ms: wikiRes.ms || 0,
    error: '',
  };

  all.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
  const seen = new Set();
  const deduped = all.filter(item => {
    const cleanLink = item.link.replace(/[?#].*$/, '').toLowerCase();
    const key = item.title.replace(/[\s\p{P}]/gu, '').toLowerCase() + '|' + cleanLink;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const finalItems = balanceBySource(deduped, MAX_ITEMS);

  const picked = new Map();
  for (const it of finalItems) picked.set(it.source, (picked.get(it.source) || 0) + 1);

  fs.writeFileSync('posts.json', JSON.stringify(finalItems, null, 2));

  const escapeXml = (str) => String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  const cdata = (str) => `<![CDATA[${String(str || '').replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
  
  // 图片是站内相对路径，写进 RSS 必须是绝对地址，否则阅读器取不到
  const absUrl = (u) => (/^https?:\/\//i.test(u) ? u : 'https://news.yaonet.de5.net' + (u.startsWith('/') ? u : '/' + u));

  const itemsXml = finalItems.map(item => `
    <item>
      <title>${cdata(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <guid isPermaLink="false">${escapeXml(item.link)}</guid>
      <description>${cdata(item.description)}</description>
      <pubDate>${new Date(item.pubDate).toUTCString()}</pubDate>
      <category>${cdata(item.category)}</category>
      <source>${escapeXml(item.source)}</source>${item.image ? `
      <media:content url="${escapeXml(absUrl(item.image))}" medium="image" />` : ''}${item.imageCredit ? `
      <media:credit role="author" scheme="urn:ebu">${escapeXml(item.imageCredit.author)}</media:credit>` : ''}${item.imageCredit && item.imageCredit.license ? `
      <media:copyright url="${escapeXml(item.imageCredit.licenseUrl || '')}">${escapeXml(item.imageCredit.license)}</media:copyright>` : ''}
    </item>`).join('');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>YAONET · 新闻聚合</title>
    <link>https://news.yaonet.de5.net</link>
    <description>聚合 ${FEEDS.length} 个新闻源，自动去重、按时间排序。</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="https://news.yaonet.de5.net/feed.xml" rel="self" type="application/rss+xml"/>
    ${itemsXml}
  </channel>
</rss>`;

  fs.writeFileSync('feed.xml', rssXml);
  console.log(`\n构建完成！共生成 ${finalItems.length} 条新闻。`);

  writeReport({
    startedAt,
    tookMs: Date.now() - t0,
    stats,
    wiki,
    rawCount: all.length,
    dedupedCount: deduped.length,
    finalItems,
    picked,
  });
}

build().catch((e) => { console.error(e); process.exit(1); });
