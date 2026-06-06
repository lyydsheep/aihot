// src/llm/parser.js

/**
 * Extract and validate a NewsData object from raw LLM response text.
 * Returns null if parsing or validation fails (triggers fallback rendering).
 *
 * @param {string} text  Raw LLM response
 * @returns {NewsData | null}
 */
function parseResponse(text) {
  // Step 1: extract JSON block (LLM may add preamble/postamble or markdown fences)
  // Try to strip ```json ... ``` first
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  const raw = fenced ? fenced[1] : text

  const match = raw.match(/\{[\s\S]*\}/)
  if (!match) {
    console.error('[parser] no JSON block found in response')
    return null
  }

  let data
  try {
    data = JSON.parse(match[0])
  } catch (err) {
    console.error('[parser] JSON.parse failed:', err.message)
    return null
  }

  // Step 2: schema validation
  if (!data || typeof data !== 'object') return null
  if (typeof data.date !== 'string') return null
  if (typeof data.headline !== 'string') data.headline = ''
  if (typeof data.editorial !== 'string') data.editorial = ''
  if (!Array.isArray(data.sections)) {
    console.error('[parser] sections is not an array')
    return null
  }

  // Validate each section and its items
  data.sections = data.sections.map(section => {
    if (!section || typeof section !== 'object') return null
    if (typeof section.name !== 'string' || !section.name) return null
    if (!Array.isArray(section.items)) section.items = []

    section.items = section.items
      .filter(item => item && typeof item.title === 'string' && typeof item.url === 'string')
      .map(item => ({
        title: item.title,
        summary: typeof item.summary === 'string' ? item.summary : '',
        url: item.url,
        source: typeof item.source === 'string' ? item.source : '',
      }))

    return section
  }).filter(Boolean)

  return data
}

module.exports = { parseResponse }
