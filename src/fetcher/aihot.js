// src/fetcher/aihot.js
const Parser = require('rss-parser')
const config = require('../../config')

const FEED_URL = 'https://aihot.virxact.com/feed/daily.xml'
const parser = new Parser()

/**
 * Fetch latest AI daily digest entries from aihot.virxact.com.
 * @returns {Promise<Array<{title: string, summary: string, url: string, source: string}>>}
 */
async function fetchAihot() {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), config.sources.timeoutMs)

  try {
    const feed = await parser.parseURL(FEED_URL)
    clearTimeout(timer)
    return feed.items
      .slice(0, config.sources.aihotLimit)
      .map(item => ({
        title: (item.title || '').trim(),
        summary: stripHtml(item.contentSnippet || item.content || item.summary || '').slice(0, 200),
        url: item.link || '',
        source: 'aihot',
      }))
      .filter(item => item.title && item.url)
  } catch (err) {
    clearTimeout(timer)
    console.error('[aihot] fetch failed:', err.message)
    return []
  }
}

function stripHtml(html) {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

module.exports = { fetchAihot }
