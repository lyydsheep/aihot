// src/generator/index.js
const fs = require('fs')
const path = require('path')
const { renderHtml } = require('./template')

const PUBLIC_DIR = path.join(__dirname, '../../public')
const ARCHIVES_DIR = path.join(PUBLIC_DIR, 'archives')
const LATEST_PATH = path.join(PUBLIC_DIR, 'latest.html')

/**
 * Build fallback NewsData from raw fetcher output when LLM fails.
 *
 * @param {RawData} rawData
 * @param {string} date
 * @returns {FallbackNewsData}
 */
function buildFallback(rawData, date) {
  const sourceLabels = {
    ruanyifeng: '技术周刊',
    aihot: 'AI 动态',
    followBuilders: 'Builder 动态',
  }

  const sections = Object.entries(rawData)
    .filter(([, items]) => items.length > 0)
    .map(([source, items]) => ({
      name: sourceLabels[source] || source,
      items,
    }))

  if (sections.length === 0) {
    return {
      date,
      headline: '',
      editorial: '',
      sections: [
        { name: 'AI 动态', items: [] },
        { name: '技术周刊', items: [] },
        { name: 'Builder 动态', items: [] },
      ],
    }
  }

  // Pad to 3 sections if fewer sources returned data
  const allNames = ['AI 动态', '技术周刊', 'Builder 动态']
  const existingNames = sections.map(s => s.name)
  allNames.forEach(name => {
    if (!existingNames.includes(name)) {
      sections.push({ name, items: [] })
    }
  })

  return { date, headline: '', editorial: '', sections }
}

/**
 * Write HTML files for the given news data.
 * Creates archive copy and overwrites latest.html.
 *
 * @param {NewsData | null} newsData  null → uses fallback from rawData
 * @param {RawData} rawData           used for fallback when newsData is null
 * @param {string} date               'YYYY-MM-DD'
 */
function generate(newsData, rawData, date) {
  if (!fs.existsSync(ARCHIVES_DIR)) {
    fs.mkdirSync(ARCHIVES_DIR, { recursive: true })
  }

  const data = newsData || buildFallback(rawData, date)
  const html = renderHtml(data)

  const archivePath = path.join(ARCHIVES_DIR, `${date}.html`)
  fs.writeFileSync(archivePath, html, 'utf8')
  fs.writeFileSync(LATEST_PATH, html, 'utf8')

  console.log(`[generator] wrote ${archivePath} and latest.html (${html.length} bytes)`)
}

module.exports = { generate, buildFallback }
