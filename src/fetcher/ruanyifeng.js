// src/fetcher/ruanyifeng.js
const Parser = require('rss-parser')
const config = require('../../config')

const FEED_URL = 'https://www.ruanyifeng.com/blog/atom.xml'
const parser = new Parser()

/**
 * Fetch latest entries from Ruan Yifeng's blog Atom feed.
 * @returns {Promise<Array<{title: string, summary: string, url: string, source: string}>>}
 */
async function fetchRuanyifeng() {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), config.sources.timeoutMs)

  try {
    const feed = await parser.parseURL(FEED_URL)
    clearTimeout(timer)
    return feed.items
      .slice(0, config.sources.ruanyifengLimit)
      .map(item => ({
        title: (item.title || '').trim(),
        summary: stripHtml(item.contentSnippet || item.summary || item.content || '').slice(0, 200),
        url: item.link || item.id || '',
        source: 'ruanyifeng',
      }))
      .filter(item => item.title && item.url)
  } catch (err) {
    clearTimeout(timer)
    console.error('[ruanyifeng] fetch failed:', err.message)
    return []
  }
}

function stripHtml(html) {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

module.exports = { fetchRuanyifeng }
