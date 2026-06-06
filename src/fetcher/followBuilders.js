// src/fetcher/followBuilders.js
const config = require('../../config')

const README_URL = 'https://raw.githubusercontent.com/zarazhangrui/follow-builders/main/README.md'

/**
 * Fetch AI builder links from follow-builders GitHub README.
 * Extracts markdown links: [title](url)
 * @returns {Promise<Array<{title: string, summary: string, url: string, source: string}>>}
 */
async function fetchFollowBuilders() {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), config.sources.timeoutMs)

  try {
    const res = await fetch(README_URL, { signal: controller.signal })
    clearTimeout(timer)

    if (!res.ok) {
      console.error('[followBuilders] HTTP', res.status)
      return []
    }

    const text = await res.text()
    const items = extractMarkdownLinks(text)
    return items.slice(0, config.sources.followBuildersLimit)
  } catch (err) {
    clearTimeout(timer)
    console.error('[followBuilders] fetch failed:', err.message)
    return []
  }
}

/**
 * Extract [title](url) markdown links from text.
 * Skips badges (shields.io), anchors (#), and empty titles.
 */
function extractMarkdownLinks(text) {
  const linkRegex = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g
  const items = []
  let match

  while ((match = linkRegex.exec(text)) !== null) {
    const title = match[1].trim()
    const url = match[2].trim()

    if (!title || url.includes('shields.io') || url.includes('badge')) continue

    items.push({
      title,
      summary: `来自 follow-builders 推荐：${title}`,
      url,
      source: 'followBuilders',
    })
  }

  // Deduplicate by URL
  const seen = new Set()
  return items.filter(item => {
    if (seen.has(item.url)) return false
    seen.add(item.url)
    return true
  })
}

module.exports = { fetchFollowBuilders }
