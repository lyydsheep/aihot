# Newspaper Layout Redesign - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the 3-column grid layout with a full-width sectioned layout, add horizontal scrollable Builder cards.

**Architecture:** Single-file rewrite of `src/generator/template.js` — replace BASE_CSS and renderNewspaper(). No backend changes. The LLM JSON contract stays identical.

**Tech Stack:** Vanilla HTML/CSS (inline `<style>` in generated HTML), no JS framework.

---

### Task 1: Rewrite BASE_CSS

**Files:**
- Modify: `src/generator/template.js:19-202`

- [ ] **Step 1: Replace the entire BASE_CSS constant**

Replace lines 19-202 (the `BASE_CSS` variable) with:

```css
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --ink: #1a1a1a;
  --gold: #b8860b;
  --bg: #f5f0e8;
  --paper: #faf7f2;
  --muted: #555;
  --card-border: #e0dbc8;
}

body {
  background: var(--bg);
  color: var(--ink);
  font-family: 'Noto Serif SC', Georgia, 'Times New Roman', 'Songti SC', serif;
  font-size: 16px;
  line-height: 1.75;
}

.wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 1.5rem 3rem;
}

/* ── Masthead ── */
.masthead {
  text-align: center;
  padding: 1.2rem 0 1rem;
  border-top: 3px double var(--ink);
  border-bottom: 3px double var(--ink);
  margin-bottom: 0;
}
.masthead-name {
  font-size: clamp(2.2rem, 5vw, 3.8rem);
  font-weight: 900;
  letter-spacing: 0.1em;
  line-height: 1.1;
}
.masthead-date {
  font-size: 0.72rem;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: #777;
  margin-top: 0.4rem;
}

/* ── Section blocks (full-width) ── */
.section-block {
  background: var(--paper);
  padding: 1.6rem 2rem;
  border-bottom: 1px solid #bbb;
}
.section-label {
  font-size: 0.65rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  font-weight: 700;
  color: var(--gold);
  margin-bottom: 0.8rem;
}
.section-hint {
  font-size: 0.65rem;
  color: #999;
  margin-left: 0.5rem;
  font-weight: 400;
}

/* ── Hero ── */
.hero {
  background: var(--paper);
  padding: 2.2rem 2.5rem 2rem;
  border-bottom: 1px solid #bbb;
}
.hero-title {
  font-size: clamp(1.8rem, 3.5vw, 2.8rem);
  font-weight: 700;
  line-height: 1.15;
  margin-bottom: 1rem;
}
.hero-title a { color: var(--ink); text-decoration: none; }
.hero-title a:hover { color: var(--gold); text-decoration: underline; }
.hero-editorial {
  font-style: italic;
  color: #444;
  font-size: 1rem;
  line-height: 1.9;
  border-left: 4px solid var(--gold);
  padding-left: 1.2rem;
  max-width: 680px;
}
.hero-editorial .drop-cap {
  float: left;
  font-size: 3.6rem;
  line-height: 0.85;
  padding-right: 0.15em;
  font-weight: 700;
  color: var(--gold);
  font-style: normal;
}

/* ── Horizontal scroll cards ── */
.scroll-row {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  padding-bottom: 4px;
}
.scroll-row::-webkit-scrollbar { height: 4px; }
.scroll-row::-webkit-scrollbar-thumb { background: #ccc; border-radius: 2px; }
.scroll-row::-webkit-scrollbar-track { background: transparent; }

/* Builder card */
.builder-card {
  flex: 0 0 auto;
  min-width: 200px;
  max-width: 260px;
  background: white;
  padding: 10px 14px;
  border: 1px solid var(--card-border);
  border-left: 3px solid var(--gold);
  scroll-snap-align: start;
  display: flex;
  flex-direction: column;
}
.builder-card-author {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--gold);
  margin-bottom: 4px;
}
.builder-card-text {
  font-size: 0.82rem;
  color: var(--muted);
  line-height: 1.6;
  flex: 1;
}
.builder-card-link {
  font-size: 0.72rem;
  color: var(--gold);
  margin-top: 6px;
}
.builder-card-link a { color: var(--gold); text-decoration: none; }
.builder-card-link a:hover { text-decoration: underline; }

/* AI card */
.ai-card {
  flex: 0 0 auto;
  min-width: 220px;
  max-width: 280px;
  background: white;
  padding: 12px 14px;
  border: 1px solid var(--card-border);
  border-top: 2px solid var(--gold);
  scroll-snap-align: start;
}
.ai-card-title {
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.4;
  margin-bottom: 5px;
}
.ai-card-title a { color: var(--ink); text-decoration: none; }
.ai-card-title a:hover { color: var(--gold); text-decoration: underline; }
.ai-card-summary {
  font-size: 0.8rem;
  color: var(--muted);
  line-height: 1.55;
}

/* ── Two-column row (周刊 + GitHub) ── */
.two-col {
  display: flex;
  background: var(--paper);
  border-bottom: 1px solid #bbb;
}
.two-col-left {
  flex: 1;
  padding: 1.6rem 2rem;
  border-right: 1px solid #ddd;
}
.two-col-right {
  flex: 1;
  padding: 1.6rem 2rem;
}

/* 周刊 items */
.weekly-item {
  padding-bottom: 0.9rem;
  margin-bottom: 0.9rem;
  border-bottom: 1px dotted #d0c8b8;
}
.weekly-item:last-child { border-bottom: none; margin-bottom: 0; }
.weekly-title {
  font-size: 0.95rem;
  font-weight: 600;
  line-height: 1.4;
  margin-bottom: 0.2rem;
}
.weekly-title a { color: var(--ink); text-decoration: none; }
.weekly-title a:hover { color: var(--gold); text-decoration: underline; }
.weekly-summary {
  font-size: 0.82rem;
  color: var(--muted);
  line-height: 1.6;
}

/* GitHub grid */
.gh-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.gh-card {
  flex: 0 0 calc(50% - 3px);
  background: white;
  padding: 7px 9px;
  border: 1px solid #e8e4d8;
}
.gh-card-name {
  font-size: 0.8rem;
  font-weight: 600;
}
.gh-card-name a { color: var(--ink); text-decoration: none; }
.gh-card-name a:hover { color: var(--gold); text-decoration: underline; }
.gh-card-desc {
  font-size: 0.72rem;
  color: #888;
  line-height: 1.4;
  margin-top: 1px;
}
.gh-card-stars {
  font-size: 0.7rem;
  color: var(--gold);
  margin-top: 2px;
}

/* ── Empty state ── */
.empty { font-style: italic; color: #999; font-size: 0.85rem; }

/* ── Footer ── */
.footer {
  padding: 1.4rem;
  text-align: center;
  font-size: 0.72rem;
  color: #999;
  letter-spacing: 0.12em;
  background: var(--paper);
}

/* ── Responsive ── */
@media (max-width: 640px) {
  .two-col { flex-direction: column; }
  .two-col-left { border-right: none; border-bottom: 1px solid #ddd; }
  .builder-card { min-width: 160px; max-width: 220px; }
  .ai-card { min-width: 180px; max-width: 240px; }
  .hero { padding: 1.5rem 1.2rem; }
  .section-block { padding: 1.2rem 1rem; }
  .wrap { padding: 0 0.8rem 2rem; }
  .gh-card { flex: 0 0 100%; }
}
```

- [ ] **Step 2: Skip — no test to run (CSS-only, visual verification follows)**

---

### Task 2: Rewrite renderNewspaper()

**Files:**
- Modify: `src/generator/template.js:211-298`

- [ ] **Step 1: Replace the renderNewspaper function**

Replace lines 211-298 with:

```js
/**
 * Render the full newspaper HTML from structured NewsData JSON.
 */
function renderNewspaper(data, date) {
  const headline = data.headline || {}

  // Build drop-cap editorial
  function editorialHtml(text) {
    if (!text) return ''
    const first = text.charAt(0)
    const rest = text.slice(1)
    return `<p class="hero-editorial"><span class="drop-cap">${h(first)}</span>${h(rest)}</p>`
  }

  // ── Builder cards ──
  const builderCards = (data.followBuilders || []).map(item => `<div class="builder-card">
    <div class="builder-card-author">${h(item.author)}</div>
    <div class="builder-card-text">${h(item.text)}</div>
    <div class="builder-card-link">${link('→ 查看原文', item.url)}</div>
  </div>`).join('\n')

  // ── AI cards ──
  const aiCards = (data.aihot || []).map((item, i) => {
    const featured = item.featured || i === 0
    return `<div class="ai-card">
      <div class="ai-card-title">${link(item.title, item.url)}</div>
      ${item.summary ? `<div class="ai-card-summary">${h(item.summary)}</div>` : ''}
    </div>`
  }).join('\n')

  // ── 周刊 items ──
  const weeklyItems = (data.ruanyifeng || []).length === 0
    ? '<p class="empty">本周暂无更新</p>'
    : (data.ruanyifeng || []).map(item => `<div class="weekly-item">
      <div class="weekly-title">${link(item.title, item.url)}</div>
      ${item.summary ? `<div class="weekly-summary">${h(item.summary)}</div>` : ''}
    </div>`).join('\n')

  // ── GitHub grid cards ──
  const ghCards = (data.githubTrending || []).map(item => `<div class="gh-card">
    <div class="gh-card-name">${link(item.title, item.url)}</div>
    ${item.desc ? `<div class="gh-card-desc">${h(item.desc)}</div>` : ''}
    ${item.stars ? `<div class="gh-card-stars">${h(item.stars)}</div>` : ''}
  </div>`).join('\n')

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>每日科技观察 · ${h(date)}</title>
  <style>${BASE_CSS}</style>
</head>
<body>
<div class="wrap">

  <header class="masthead">
    <div class="masthead-name">每日科技观察</div>
    <div class="masthead-date">${h(date)}</div>
  </header>

  <section class="hero">
    <h1 class="hero-title">${link(headline.title || '今日科技日报', headline.url)}</h1>
    ${editorialHtml(headline.editorial)}
  </section>

  <section class="section-block">
    <div class="section-label">Builder 动态<span class="section-hint">← 滑动查看更多 →</span></div>
    <div class="scroll-row">
      ${builderCards || '<p class="empty">本期暂无内容</p>'}
    </div>
  </section>

  <section class="section-block">
    <div class="section-label">AI 动态<span class="section-hint">← 滑动查看更多 →</span></div>
    <div class="scroll-row">
      ${aiCards || '<p class="empty">本期暂无内容</p>'}
    </div>
  </section>

  <div class="two-col">
    <div class="two-col-left">
      <div class="section-label">技术周刊</div>
      ${weeklyItems}
    </div>
    <div class="two-col-right">
      <div class="section-label">GitHub 趋势</div>
      <div class="gh-grid">
        ${ghCards || '<p class="empty">本期暂无内容</p>'}
      </div>
    </div>
  </div>

  <footer class="footer">由 DeepSeek 整理聚合 · ${h(date)}</footer>

</div>
</body>
</html>`
}
```

- [ ] **Step 2: Delete the injectControls function (line 330)**

It's a no-op stub, no longer needed:

```js
// DELETE lines 329-332:
// Legacy — called by generator/index.js; strips any LLM HTML artefacts (unused now)
function injectControls(html) { return html }
```

- [ ] **Step 3: Update module.exports**

Replace line 332 with:

```js
module.exports = { renderNewspaper, buildFallbackHtml }
```

---

### Task 3: Update buildFallbackHtml()

**Files:**
- Modify: `src/generator/template.js:300-327`

- [ ] **Step 1: Replace buildFallbackHtml to match new card-based data shapes**

Replace lines 300-327 with:

```js
/**
 * Build fallback HTML directly from raw fetcher data when LLM fails.
 */
function buildFallbackHtml(rawData, date) {
  const data = {
    headline: { title: `每日科技观察 · ${date}`, url: '', editorial: '' },
    aihot: (rawData.aihot || []).map((i, idx) => ({
      title: i.title, url: i.url, summary: i.summary, featured: idx === 0,
    })),
    ruanyifeng: (rawData.ruanyifeng || []).map(i => ({
      title: i.title, url: i.url, summary: i.summary,
    })),
    githubTrending: (rawData.githubTrending || []).map(i => ({
      title: i.title, url: i.url, desc: i.summary, stars: '',
    })),
    followBuilders: (rawData.followBuilders || []).map(i => ({
      author: i.title.split('：')[0] || i.title,
      text: i.summary || i.title,
      url: i.url,
    })),
  }
  return renderNewspaper(data, date)
}
```

(No semantic change — the data mapping stays the same.)

---

### Task 4: Format and verify

**Files:**
- Modify: `src/generator/template.js`

- [ ] **Step 1: Run gofmt and gci on the file**

```bash
gofmt -w /Users/faiz/workspace/projects/demo/aihot/newspaper/src/generator/template.js
```

Note: This is a `.js` file, not `.go` — skip gofmt/gci. No formatting needed.

- [ ] **Step 2: Generate a test HTML to verify visually**

```bash
cd /Users/faiz/workspace/projects/demo/aihot/newspaper && node -e "
const { renderNewspaper } = require('./src/generator/template');
const fs = require('fs');
const data = {
  headline: { title: 'Anthropic 发布 Claude 4.6，模型能力再升级', url: 'https://example.com/1', editorial: '作为科技编辑，我认为本周最值得关注的事件莫过于 Claude 4.6 的发布。这不仅是一次模型迭代，更标志着 AI Agent 从概念走向产品化的关键转折。Skills API 的引入让开发者能够以模块化方式编排 AI 工作流，这种设计思路远超竞品。' },
  followBuilders: [
    { author: 'Guillermo Rauch', text: 'Claude Cowork is the most ambitious agent platform we\'ve seen. The Skills API model fundamentally changes how developers interact with AI systems.', url: 'https://x.com/rauchg' },
    { author: 'Aaron Levie', text: 'Enterprise AI adoption is accelerating faster than cloud did. The key bottleneck is not technology but organizational readiness and change management.', url: 'https://x.com/levie' },
    { author: 'Garry Tan', text: 'The best founders understand that AI is not just a feature — it\'s a platform shift on the scale of mobile and cloud combined.', url: 'https://x.com/garrytan' },
    { author: 'Kelsey Hightower', text: 'Simplicity is the ultimate sophistication in system design. The best abstractions hide complexity without limiting capability.', url: 'https://x.com/kelseyhightower' },
    { author: 'Andrej Karpathy', text: 'The future of programming is not writing code but curating and guiding AI-generated solutions. We are becoming AI shepherds.', url: 'https://x.com/karpathy' }
  ],
  aihot: [
    { title: 'Anthropic 发布 Claude 4.6，新增 Skills API', url: 'https://example.com/2', summary: 'Claude 4.6 带来了全新的 Skills API，允许开发者自定义 AI 工作流。这标志着 Anthropic 在 agent 领域的重要布局。', featured: true },
    { title: 'OpenAI 与 Apple 达成深度合作', url: 'https://example.com/3', summary: 'ChatGPT 将深度集成到 iOS 18 中，Siri 获得 GPT-5 能力。用户无需注册即可在系统级使用 AI。', featured: false },
    { title: 'Google 推出 Gemini 3.0 多模态模型', url: 'https://example.com/4', summary: 'Gemini 3.0 支持实时视频理解，多模态能力大幅提升。面向开发者提供慷慨的免费 tier。', featured: false },
    { title: 'Cloudflare 发布 AI Gateway 2.0', url: 'https://example.com/5', summary: '支持多模型路由和成本优化，企业可统一管理所有 AI API 调用。内置缓存和 fallback 策略。', featured: false },
    { title: 'Meta 开源新一代代码生成模型', url: 'https://example.com/6', summary: 'CodeLlama 3 在 HumanEval 基准上超越 GPT-4，支持 100+ 编程语言，上下文窗口达 128K。', featured: false },
    { title: '阿里巴巴发布通义千问 3.0', url: 'https://example.com/7', summary: '在 MMLU 和 C-Eval 等中文基准测试上取得最佳成绩，支持 1M 超长上下文。', featured: false }
  ],
  ruanyifeng: [
    { title: '#399 · AI 与编程的范式转移', url: 'https://ruanyifeng.com/399', summary: '探讨 LLM 如何重塑软件工程的各个环节，从需求分析到代码审查。' },
    { title: '#398 · 前端工具链 2026', url: 'https://ruanyifeng.com/398', summary: 'Vite 6.0、Biome 2.0、Turbopack 的进展与对比，前端构建进入 Rust 时代。' },
    { title: '#397 · 数据库新趋势', url: 'https://ruanyifeng.com/397', summary: '向量数据库与 SQL 的融合，DuckDB 在生产环境中的创新应用案例。' }
  ],
  githubTrending: [
    { title: 'obra/superpowers', url: 'https://github.com/obra/superpowers', desc: 'AI agent 开发框架', stars: '⭐1,008' },
    { title: 'CopilotKit/CopilotKit', url: 'https://github.com/CopilotKit', desc: 'React AI 组件库', stars: '⭐613' },
    { title: 'withastro/astro', url: 'https://github.com/withastro', desc: '现代 Web 框架', stars: '⭐487' },
    { title: 'pkgxdev/pkgx', url: 'https://github.com/pkgxdev', desc: '通用包管理器', stars: '⭐352' },
    { title: 'microsoft/typescript', url: 'https://github.com/microsoft', desc: 'TypeScript 7.0 beta', stars: '⭐298' },
    { title: 'oven-sh/bun', url: 'https://github.com/oven-sh', desc: '快速 JS 运行时', stars: '⭐264' }
  ]
};
fs.writeFileSync('public/test-new-template.html', renderNewspaper(data, '2026-06-06'));
console.log('Wrote public/test-new-template.html');
"
```

- [ ] **Step 3: Open in browser to verify**

```bash
open /Users/faiz/workspace/projects/demo/aihot/newspaper/public/test-new-template.html
```

Visually check:
- [ ] Masthead displays correctly
- [ ] Hero section with drop-cap editorial renders
- [ ] Builder cards scroll horizontally with snap
- [ ] AI cards scroll horizontally with snap
- [ ] Two-column layout (周刊 | GitHub) renders side by side
- [ ] GitHub cards arranged in 2-column grid
- [ ] Resize browser to <640px — sections stack vertically
- [ ] All links are clickable and open in new tab

- [ ] **Step 4: Commit**

```bash
cd /Users/faiz/workspace/projects/demo/aihot/newspaper && git add src/generator/template.js && git commit -m "$(cat <<'EOF'
feat: redesign newspaper layout from 3-column grid to full-width sections

Replace the 3-column grid with a full-width sectioned layout. Builder
and AI sections use horizontal scroll cards with CSS Scroll Snap.
GitHub trending uses a compact 2-column grid. Add drop-cap editorial
and unify typography on Noto Serif SC.

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

### Task 5: Deploy verification

- [ ] **Step 1: Push to GitHub**

```bash
cd /Users/faiz/workspace/projects/demo/aihot/newspaper && git push
```

- [ ] **Step 2: Wait for Vercel deploy and check**

Check https://newspaper-daily.vercel.app/ after deploy completes (1-2 minutes). Verify:
- [ ] Page loads without errors
- [ ] Builder section appears between hero and AI section
- [ ] Horizontal scroll cards work on both desktop and mobile
- [ ] GitHub trending renders as compact grid
- [ ] Layout is responsive on mobile viewport

> **Note:** If Vercel doesn't auto-deploy from this repo/branch, manually trigger a deploy or verify via the test HTML already generated.
