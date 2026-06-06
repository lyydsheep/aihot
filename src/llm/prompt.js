// src/llm/prompt.js
//
// LLM is asked to return structured JSON content — NOT HTML.
// Node.js owns the layout/CSS (see template.js). This guarantees correct grid layout.

const SYSTEM_PROMPT = `你是一位资深科技编辑，负责整理每日科技日报的内容。
你的输出是纯 JSON，供程序渲染成报纸页面，禁止输出任何 HTML 或 CSS。

输出 JSON 结构（严格遵守，key 名称一字不差）：
{
  "headline": {
    "title": "今日最重要标题，20字以内",
    "url": "对应原始链接",
    "editorial": "编辑导语，200字左右，有明确观点和立场，不是事实罗列，体现科技编辑视角"
  },
  "aihot": [
    {
      "title": "文章标题",
      "url": "原始链接",
      "summary": "写2-3句摘要。第一句概括核心事件，第二、三句分析其意义、行业影响或相关背景。控制在150字以内。",
      "featured": true
    }
  ],
  "ruanyifeng": [
    { "title": "文章标题", "url": "原始链接", "summary": "2-3句摘要，介绍文章的核心观点和关键技术内容。控制在120字以内。" }
  ],
  "githubTrending": [
    { "title": "owner/repo", "url": "原始链接", "desc": "必填：中文介绍项目用途和核心亮点，2-3句话，说明项目解决了什么问题、有什么特色，不超过80字", "stars": "stars信息" }
  ],
  "followBuilders": [
    { "author": "作者名", "text": "推文核心观点及关键背景，不超过120字", "url": "原始推文链接" }
  ]
}

规则：
1. 只输出 JSON，不加任何说明文字，不加 markdown 代码块标记
2. aihot 第一条 featured: true，其余 featured: false
3. 所有 url 必须是原始数据中的真实链接，不得使用聚合页链接
4. ruanyifeng 为空时输出空数组 []
5. 所有文字描述字段（summary、desc、text、editorial、title）必须使用中文，英文内容需翻译成中文`

/**
 * Build messages asking LLM to return structured JSON content.
 *
 * @param {object} rawData  { ruanyifeng, aihot, followBuilders, githubTrending }
 * @param {string} date     'YYYY-MM-DD'
 * @returns {Array<{role: string, content: string}>}
 */
function buildPrompt(rawData, date) {
  const hasContent = Object.values(rawData).some(arr => arr.length > 0)
  if (!hasContent) {
    throw new Error('No content to summarize — all sources returned empty')
  }

  const trimmed = {
    aihot: rawData.aihot.map(i => ({
      title: i.title, url: i.url,
      summary: (i.summary || '').slice(0, 250),
    })),
    ruanyifeng: rawData.ruanyifeng.map(i => ({
      title: i.title, url: i.url,
      summary: (i.summary || '').slice(0, 250),
    })),
    followBuilders: rawData.followBuilders.map(i => ({
      title: i.title, url: i.url,
      summary: (i.summary || '').slice(0, 300),
    })),
    githubTrending: rawData.githubTrending.map(i => ({
      title: i.title, url: i.url,
      // use 'desc' to match output schema — LLM must translate to Chinese
      desc: (i.summary || '').replace(/\s*·\s*⭐.*$/, '').slice(0, 200),
      stars: (i.summary || '').match(/(⭐[^·]*)/)?.[1]?.trim() || '',
    })),
  }

  const userContent = `今天是 ${date}。请根据以下原始数据，输出科技日报的内容 JSON。

原始数据：
${JSON.stringify(trimmed, null, 2)}

注意：所有 url 字段必须直接使用原始数据中的链接。githubTrending 每条必须输出 desc 字段（中文翻译）。现在输出 JSON：`

  return [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: userContent },
  ]
}

module.exports = { buildPrompt }
