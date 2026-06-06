// src/fetcher/index.js
const { fetchRuanyifeng } = require('./ruanyifeng')
const { fetchAihot } = require('./aihot')
const { fetchFollowBuilders } = require('./followBuilders')

/**
 * Run all fetchers concurrently.
 * Returns RawData — failed sources return empty arrays, never throws.
 *
 * @param {(event: object) => void} emit  SSE emitter from the route handler
 * @returns {Promise<{ruanyifeng: RawItem[], aihot: RawItem[], followBuilders: RawItem[]}>}
 */
async function fetchAll(emit) {
  const sources = [
    { name: 'ruanyifeng', fn: fetchRuanyifeng },
    { name: 'aihot', fn: fetchAihot },
    { name: 'followBuilders', fn: fetchFollowBuilders },
  ]

  const results = await Promise.allSettled(sources.map(s => s.fn()))
  const data = { ruanyifeng: [], aihot: [], followBuilders: [] }

  results.forEach((result, i) => {
    const { name } = sources[i]
    if (result.status === 'fulfilled') {
      data[name] = result.value
      emit({ stage: 'fetching', source: name, status: 'ok', count: result.value.length })
    } else {
      console.error(`[fetchAll] ${name} rejected:`, result.reason)
      emit({ stage: 'fetching', source: name, status: 'error', count: 0 })
    }
  })

  return data
}

module.exports = { fetchAll }
