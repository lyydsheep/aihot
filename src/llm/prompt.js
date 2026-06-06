// src/llm/prompt.js

const SYSTEM_PROMPT = `你是一位资深科技编辑，负责将原始信息整理成一份日报。
你的风格：有观点，不平淡。导语要有立场，不要罗列事实。
输出必须是合法的 JSON，不加任何 markdown 代码块标记，直接输出 JSON。`

/**
 * Build the messages array for the OpenAI-compatible chat completions API.
 *
 * @param {object} rawData  { ruanyifeng: RawItem[], aihot: RawItem[], followBuilders: RawItem[] }
 * @param {string} date     'YYYY-MM-DD'
 * @returns {Array<{role: string, content: string}>}
 */
function buildPrompt(rawData, date) {
  const hasContent = Object.values(rawData).some(arr => arr.length > 0)

  if (!hasContent) {
    throw new Error('No content to summarize — all sources returned empty')
  }

  const userContent = `今天是 ${date}。

以下是各数据源的原始内容（每条只有标题和摘要）：

${JSON.stringify(rawData, null, 2)}

请将以上内容整理成一份日报，输出严格符合以下 JSON schema 的对象：

{
  "date": "${date}",
  "headline": "今日头条标题（一句话，25字以内，吸引眼球）",
  "editorial": "编辑导语（100字左右，有观点有立场，不是事实罗列）",
  "sections": [
    {
      "name": "AI 动态",
      "items": [
        { "title": "...", "summary": "2-3句话摘要", "url": "...", "source": "aihot" }
      ]
    },
    {
      "name": "技术周刊",
      "items": [
        { "title": "...", "summary": "2-3句话摘要", "url": "...", "source": "ruanyifeng" }
      ]
    },
    {
      "name": "Builder 动态",
      "items": [
        { "title": "...", "summary": "2-3句话摘要", "url": "...", "source": "followBuilders" }
      ]
    }
  ]
}

注意：
- sections 中空的类别也要保留（items 为空数组）
- 只输出 JSON，不加任何其他文字
- 所有字段必须存在`

  return [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: userContent },
  ]
}

module.exports = { buildPrompt }
