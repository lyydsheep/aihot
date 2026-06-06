// src/llm/index.js
const OpenAI = require('openai')
const config = require('../../config')
const { buildPrompt } = require('./prompt')
const { parseResponse } = require('./parser')

let openaiClient = null

function getClient() {
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: config.openai.apiKey,
      baseURL: config.openai.baseURL,
    })
  }
  return openaiClient
}

/**
 * Summarize raw fetched data into structured NewsData using the LLM.
 * Returns null on failure (caller should use fallback rendering).
 *
 * @param {RawData} rawData
 * @param {string} date  'YYYY-MM-DD'
 * @param {(event: object) => void} emit  SSE emitter
 * @returns {Promise<NewsData | null>}
 */
async function summarize(rawData, date, emit) {
  emit({ stage: 'llm', status: 'calling' })

  let messages
  try {
    messages = buildPrompt(rawData, date)
  } catch (err) {
    console.error('[llm] buildPrompt failed:', err.message)
    emit({ stage: 'llm', status: 'error', message: err.message })
    return null
  }

  try {
    const client = getClient()
    const completion = await client.chat.completions.create({
      model: config.openai.model,
      messages,
      temperature: 0.7,
      max_tokens: 3000,
    })

    const text = completion.choices[0]?.message?.content || ''
    const newsData = parseResponse(text)

    if (!newsData) {
      emit({ stage: 'llm', status: 'parse_failed' })
      console.error('[llm] parseResponse returned null. Raw response:\n', text.slice(0, 500))
      return null
    }

    emit({ stage: 'llm', status: 'ok' })
    return newsData
  } catch (err) {
    console.error('[llm] API call failed:', err.message)
    emit({ stage: 'llm', status: 'error', message: err.message })
    return null
  }
}

module.exports = { summarize }
