// src/generator/template.js
//
// Owns the complete HTML/CSS layout. LLM only provides content (JSON).
// This guarantees the 3-column grid is always correct — no LLM CSS drift.

function h(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function link(text, url, cls) {
  if (!url) return h(text)
  return `<a href="${h(url)}" target="_blank" rel="noopener"${cls ? ` class="${cls}"` : ''}>${h(text)}</a>`
}

const BASE_CSS = `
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
`.trim()

/**
 * Render the full newspaper HTML from structured NewsData JSON.
 *
 * @param {NewsData} data   Parsed LLM JSON output
 * @param {string}   date   'YYYY-MM-DD'
 * @returns {string}  Complete HTML document
 */
function renderNewspaper(data, date) {
  const headline = data.headline || {}

  function editorialHtml(text) {
    if (!text) return ''
    const first = text.charAt(0)
    const rest = text.slice(1)
    return `<p class="hero-editorial"><span class="drop-cap">${h(first)}</span>${h(rest)}</p>`
  }

  const builderCards = (data.followBuilders || []).map(item => `<div class="builder-card">
    <div class="builder-card-author">${h(item.author)}</div>
    <div class="builder-card-text">${h(item.text)}</div>
    <div class="builder-card-link">${link('→ 查看原文', item.url)}</div>
  </div>`).join('\n')

  const aiCards = (data.aihot || []).map((item) => `<div class="ai-card">
    <div class="ai-card-title">${link(item.title, item.url)}</div>
    ${item.summary ? `<div class="ai-card-summary">${h(item.summary)}</div>` : ''}
  </div>`).join('\n')

  const weeklyItems = (data.ruanyifeng || []).length === 0
    ? '<p class="empty">本周暂无更新</p>'
    : (data.ruanyifeng || []).map(item => `<div class="weekly-item">
      <div class="weekly-title">${link(item.title, item.url)}</div>
      ${item.summary ? `<div class="weekly-summary">${h(item.summary)}</div>` : ''}
    </div>`).join('\n')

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

/**
 * Build fallback HTML directly from raw fetcher data when LLM fails.
 *
 * @param {RawData} rawData
 * @param {string}  date
 * @returns {string}
 */
function buildFallbackHtml(rawData, date) {
  // Map raw data into the NewsData shape so we can reuse renderNewspaper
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
      author: (i.title && i.title.split('：')[0]) || i.title || '',
      text: i.summary || i.title,
      url: i.url,
    })),
  }
  return renderNewspaper(data, date)
}

module.exports = { renderNewspaper, buildFallbackHtml }
