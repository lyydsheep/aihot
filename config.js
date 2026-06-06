// config.js
require('dotenv').config()

module.exports = {
  port: parseInt(process.env.PORT || '3000', 10),
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    baseURL: process.env.OPENAI_BASE_URL || 'https://api.deepseek.com/v1',
    model: process.env.OPENAI_MODEL || 'deepseek-chat',
  },
  sources: {
    ruanyifengLimit: 10,
    aihotLimit: 15,
    followBuildersLimit: 10,
    timeoutMs: 10000,
  },
}
