// server.js
const express = require('express')
const path = require('path')
const fs = require('fs')
const cron = require('node-cron')
const config = require('./config')
const { fetchAll } = require('./src/fetcher/index')
const { summarize } = require('./src/llm/index')
const { generate } = require('./src/generator/index')

const app = express()

// JSON API routes MUST come before express.static to avoid /archives/ directory redirect
// GET /archives — JSON API for archive list
app.get('/archives', (req, res) => {
  const archivesDir = path.join(__dirname, 'public', 'archives')
  if (!fs.existsSync(archivesDir)) return res.json([])
  const files = fs.readdirSync(archivesDir)
    .filter(f => f.endsWith('.html') && f !== '.gitkeep')
    .sort()
    .reverse()
    .map(f => ({ date: f.replace('.html', ''), url: `/archives/${f}` }))
  res.json(files)
})

// Serve static assets (style.css, archives/*.html)
app.use(express.static(path.join(__dirname, 'public')))

// GET / — serve latest.html or cold-start guide
app.get('/', (req, res) => {
  const latestPath = path.join(__dirname, 'public', 'latest.html')
  if (fs.existsSync(latestPath)) {
    res.sendFile(latestPath)
  } else {
    res.send(`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>每日科技观察 — 初始化</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="masthead">
    <div class="masthead__top">
      <div class="masthead__logo">📰</div>
      <div class="masthead__name">每日科技观察</div>
    </div>
    <div class="masthead__controls">
      <button class="btn-refresh" onclick="startRefresh()">获取最新消息</button>
    </div>
    <div id="progress" class="progress" style="display:none">等待开始...</div>
  </header>
  <main style="max-width:1200px;margin:3rem auto;padding:0 2rem;text-align:center;background:#faf7f2">
    <p style="font-size:1.2rem;color:#555;padding:2rem 0">欢迎！点击上方按钮获取今日科技日报。</p>
  </main>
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
        if (data.stage === 'fetching') progress.textContent = '正在抓取 ' + data.source + '...'
        else if (data.stage === 'llm') progress.textContent = '正在调用 AI 整理内容...'
        else if (data.stage === 'rendering') progress.textContent = '正在生成页面...'
        else if (data.stage === 'done') { es.close(); setTimeout(() => location.reload(), 800) }
        else if (data.stage === 'error') { progress.textContent = '出错：' + (data.message || '未知'); btn.disabled = false; es.close() }
      }
      es.onerror = function() { progress.textContent = '连接断开'; btn.disabled = false; es.close() }
    }
  </script>
</body>
</html>`)
  }
})

// GET /refresh — SSE generation pipeline
app.get('/refresh', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()

  function emit(event) {
    res.write(`data: ${JSON.stringify(event)}\n\n`)
  }

  const date = new Date().toISOString().slice(0, 10)

  try {
    const rawData = await fetchAll(emit)

    const totalItems = Object.values(rawData).reduce((sum, arr) => sum + arr.length, 0)
    if (totalItems === 0) {
      emit({ stage: 'error', message: '所有数据源均无法访问，请检查网络连接' })
      res.end()
      return
    }

    const newsData = await summarize(rawData, date, emit)

    emit({ stage: 'rendering', status: 'ok' })
    generate(newsData, rawData, date)

    emit({ stage: 'done' })
  } catch (err) {
    console.error('[server] pipeline error:', err)
    emit({ stage: 'error', message: err.message })
  }

  res.end()
})

// GET /archives-list — HTML page listing archives
app.get('/archives-list', (req, res) => {
  const archivesDir = path.join(__dirname, 'public', 'archives')
  let files = []
  if (fs.existsSync(archivesDir)) {
    files = fs.readdirSync(archivesDir)
      .filter(f => f.endsWith('.html') && f !== '.gitkeep')
      .sort()
      .reverse()
  }

  const items = files.map(f => {
    const date = f.replace('.html', '')
    return `<li><a href="/archives/${f}">📄 ${date}</a></li>`
  }).join('')

  res.send(`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>历史存档 — 每日科技观察</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="masthead">
    <div class="masthead__top">
      <div class="masthead__logo">📰</div>
      <div class="masthead__name">每日科技观察</div>
    </div>
    <div class="masthead__controls">
      <a class="btn-archives" href="/">← 返回最新</a>
    </div>
  </header>
  <div class="archives-page">
    <h2>历史存档</h2>
    ${files.length > 0 ? `<ul class="archives-list">${items}</ul>` : '<p style="color:#999">暂无存档</p>'}
  </div>
</body>
</html>`)
})

// Auto-generate every day at 07:00
cron.schedule('0 7 * * *', async () => {
  console.log('[cron] running daily generation...')
  const date = new Date().toISOString().slice(0, 10)
  const noop = () => {}
  try {
    const rawData = await fetchAll(noop)
    const newsData = await summarize(rawData, date, noop)
    generate(newsData, rawData, date)
    console.log('[cron] daily generation complete')
  } catch (err) {
    console.error('[cron] generation failed:', err.message)
  }
})

app.listen(config.port, () => {
  console.log(`📰 每日科技观察 running at http://localhost:${config.port}`)
  console.log(`   Visit http://localhost:${config.port} and click 获取最新消息`)
})
