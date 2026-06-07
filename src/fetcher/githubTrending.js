// src/fetcher/githubTrending.js
//
// Fetches trending repositories via GitHub Search API (reliable from China).
// Falls back to scraping the /trending page if no GITHUB_TOKEN is configured.

const config = require('../../config')

const GITHUB_API = 'https://api.github.com'

/**
 * Fetch trending repositories, preferring the API when a token is available.
 *
 * @returns {Promise<Array<{title: string, summary: string, url: string, source: string}>>}
 */
async function fetchGithubTrending() {
  const token = config.github.token

  if (token) {
    try {
      return await fetchViaApi(token)
    } catch (err) {
      console.error('[githubTrending] API fetch failed:', err.message)
      // Fall through to scraping
    }
  }

  return await fetchViaScraping()
}

/**
 * Use GitHub Search API to find repos created in the last 7 days, sorted by stars.
 * Requires a GITHUB_TOKEN (personal access token or fine-grained token).
 */
async function fetchViaApi(token) {
  const since = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10)
  const q = `created:>${since}`
  const url = `${GITHUB_API}/search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=${config.sources.githubTrendingLimit}`

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), config.sources.timeoutMs)

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github+json',
        'User-Agent': 'newspaper-bot/1.0',
      },
    })
    clearTimeout(timer)

    if (!res.ok) {
      const text = await res.text()
      throw new Error(`GitHub API ${res.status}: ${text.slice(0, 200)}`)
    }

    const json = await res.json()
    return (json.items || []).map(repo => ({
      title: repo.full_name,
      summary: [
        repo.description || '',
        `⭐ ${repo.stargazers_count} stars · ${repo.language || 'N/A'}`,
      ].filter(Boolean).join(' · ').slice(0, 250),
      url: repo.html_url,
      source: 'githubTrending',
    }))
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Scrape the /trending page (unreliable from China, kept as fallback).
 */
async function fetchViaScraping() {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), config.sources.timeoutMs)

  try {
    const res = await fetch('https://github.com/trending', {
      signal: controller.signal,
      headers: {
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'accept': 'text/html',
        'accept-language': 'en-US,en;q=0.9',
      },
    })
    clearTimeout(timer)

    if (!res.ok) {
      console.error('[githubTrending] HTTP', res.status)
      return []
    }

    const html = await res.text()
    return parseRepos(html)
  } catch (err) {
    clearTimeout(timer)
    console.error('[githubTrending] scraping failed:', err.message)
    return []
  }
}

function parseRepos(html) {
  const articles = [...html.matchAll(/<article[^>]*class="[^"]*Box-row[^"]*"[^>]*>([\s\S]*?)<\/article>/g)]
  const items = []

  for (const [, body] of articles) {
    const pathM = body.match(/<h2[^>]*>\s*<a[^>]*href="\/([^"]+)"/)
    if (!pathM) continue
    const repoPath = pathM[1].trim().replace(/\s+/g, '')
    const url = `https://github.com/${repoPath}`

    const descM = body.match(/<p[^>]*col-9[^>]*>\s*([\s\S]*?)\s*<\/p>/)
    const desc = descM ? stripHtml(descM[1]).trim() : ''

    const starsM = body.match(/([\d,]+)\s*stars today/i)
    const starsToday = starsM ? starsM[1].replace(',', '') : ''

    const totalM = body.match(/aria-label="([\d,]+) users starred this repository"/)
    const totalStars = totalM ? totalM[1] : ''

    const starsNote = starsToday
      ? `⭐ ${starsToday} stars today`
      : totalStars
        ? `⭐ ${totalStars} total stars`
        : ''

    const title = repoPath
    const summary = [desc, starsNote].filter(Boolean).join(' · ').slice(0, 200)

    items.push({ title, summary, url, source: 'githubTrending' })
    if (items.length >= config.sources.githubTrendingLimit) break
  }

  console.log(`[githubTrending] scraped ${items.length} trending repos`)
  return items
}

function stripHtml(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

module.exports = { fetchGithubTrending }
