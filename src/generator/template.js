// src/generator/template.js

/**
 * Escape HTML special characters to prevent XSS.
 */
function h(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * Render a single news item as HTML.
 */
function renderItem(item) {
  return `
    <article class="news-item">
      <h3 class="news-item__title">
        <a href="${h(item.url)}" target="_blank" rel="noopener">${h(item.title)}</a>
      </h3>
      ${item.summary ? `<p class="news-item__summary">${h(item.summary)}</p>` : ''}
    </article>`
}

/**
 * Render a section column.
 */
function renderSection(section) {
  const items = section.items.length > 0
    ? section.items.map(renderItem).join('')
    : '<p class="news-item--empty">本期暂无此源内容</p>'

  return `
    <section class="news-section">
      <h2 class="news-section__title">${h(section.name)}</h2>
      <div class="news-section__divider"></div>
      ${items}
    </section>`
}

/**
 * Render the full newspaper HTML page.
 *
 * @param {NewsData | FallbackNewsData} newsData
 * @returns {string}  Complete HTML document
 */
function renderHtml(newsData) {
  const { date, headline, editorial, sections } = newsData

  const headlineBlock = headline
    ? `<div class="masthead__headline"><h1>${h(headline)}</h1></div>`
    : ''

  const editorialBlock = editorial
    ? `<div class="masthead__editorial"><p>${h(editorial)}</p></div>`
    : ''

  const sectionsHtml = sections.map(renderSection).join('')

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>每日科技观察 · ${h(date)}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="masthead">
    <div class="masthead__top">
      <div class="masthead__logo">📰</div>
      <div class="masthead__name">每日科技观察</div>
      <div class="masthead__date">${h(date)}</div>
    </div>
    <div class="masthead__controls">
      <button class="btn-refresh" onclick="startRefresh()">获取最新消息</button>
      <a class="btn-archives" href="/archives-list">历史存档</a>
    </div>
    <div id="progress" class="progress" style="display:none"></div>
    ${headlineBlock}
    ${editorialBlock}
  </header>

  <main class="newspaper-grid">
    ${sectionsHtml}
  </main>

  <footer class="footer">
    <p>由 DeepSeek 整理聚合 · 生成于 ${h(date)}</p>
  </footer>

  <script>
    function startRefresh() {
      const btn = document.querySelector('.btn-refresh')
      const progress = document.getElementById('progress')
      btn.disabled = true
      progress.style.display = 'block'
      progress.textContent = '正在连接...'

      const es = new EventSource('/refresh')

      es.onmessage = function(e) {
        const data = JSON.parse(e.data)
        if (data.stage === 'fetching') {
          progress.textContent = '正在抓取 ' + data.source + '...'
        } else if (data.stage === 'llm') {
          progress.textContent = '正在调用 AI 整理内容...'
        } else if (data.stage === 'rendering') {
          progress.textContent = '正在生成页面...'
        } else if (data.stage === 'done') {
          progress.textContent = '完成！正在刷新...'
          es.close()
          setTimeout(() => location.reload(), 800)
        } else if (data.stage === 'error') {
          progress.textContent = '出错了：' + (data.message || '未知错误')
          btn.disabled = false
          es.close()
        }
      }

      es.onerror = function() {
        progress.textContent = '连接断开'
        btn.disabled = false
        es.close()
      }
    }
  </script>
</body>
</html>`
}

module.exports = { renderHtml }
