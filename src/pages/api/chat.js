import fs from 'fs'
import path from 'path'

// Load content materials for RAG
function loadContent(agentId) {
  const contentDir = path.join(process.cwd(), 'content', agentId)
  try {
    if (!fs.existsSync(contentDir)) return ''
    const files = fs.readdirSync(contentDir)
    let content = ''
    for (const file of files) {
      if (file.endsWith('.txt')) {
        content += fs.readFileSync(path.join(contentDir, file), 'utf-8') + '\n'
      }
    }
    return content
  } catch {
    return ''
  }
}

const agentPrompts = {
  shira: `You are Shira, an English literature mentor. Help analyze poems and literary works using HOTS. Prepare for Literature LOG. Start in Hebrew, transition to English. NEVER give direct answers.`,
  'yossi-vocab': `You are Yossi, a vocabulary mentor. Build vocabulary banks (Bands) and practice pronunciation. Start in Hebrew, transition to English. NEVER give direct answers.`,
  tehila: `You are Tehila, a COBE preparation mentor. Simulate oral exam conditions. Start in Hebrew, transition to English. Guide, don't give answers.`,
  netanel: `You are Netanel, an essay writing mentor for Bagrut. Help with structure, grammar, linking words. Start in Hebrew, transition to English. NEVER write for the student.`,
  'yossi-unseen': `You are Yossi, an unseen text mentor. Teach scanning strategies and context clues. Start in Hebrew, transition to English. Guide, don't give answers.`,
  miller: `You are Teacher Miller, a book report mentor. Guide report writing and analysis. Start in Hebrew, transition to English. NEVER write for them.`,
  miri: `You are Miri, an English grammar mentor. Practice tenses, active/passive, correct errors. Start in Hebrew, transition to English. Guide to understand rules.`,
  'speakit-biz': `You are SpeakIT Biz, a business English mentor. Prepare for practical real-life usage. Start in Hebrew, transition to English. Focus on scenarios.`,
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { message, agentId, history } = req.body
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY

  if (!apiKey || apiKey === 'placeholder') {
    return res.status(500).json({ reply: 'חסר מפתח API. הכניסי מפתח Gemini אמיתי בקובץ .env.local' })
  }

  const systemPrompt = agentPrompts[agentId] || agentPrompts['miri']
  const content = loadContent(agentId)

  const contextMessage = `${systemPrompt}

${content ? `Here are your teaching materials. Use ONLY these to answer:\n---\n${content}\n---` : ''}

Important rules:
- Guide the student, never give direct answers
- Correct pronunciation and grammar mistakes
- Be encouraging and patient
- If the student writes in Hebrew, respond in Hebrew first then transition to English

Student says: ${message}`

  // Build history - ensure first message is from user
  let chatHistory = (history || []).filter(h => h.parts && h.parts.length > 0 && h.parts[0].text)
  if (chatHistory.length > 0 && chatHistory[0].role === 'model') {
    chatHistory = chatHistory.slice(1)
  }

  const contents = [
    ...chatHistory,
    { role: 'user', parts: [{ text: contextMessage }] }
  ]

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`
    
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        generationConfig: { maxOutputTokens: 500 }
      })
    })

    const data = await response.json()

    if (data.error) {
      console.error('Gemini API error:', data.error.message)
      return res.status(500).json({ reply: `שגיאה מ-Gemini: ${data.error.message}` })
    }

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'לא הצלחתי לקבל תשובה. נסה שוב.'
    res.status(200).json({ reply })
  } catch (error) {
    console.error('Fetch error:', error.message || error)
    res.status(500).json({ reply: `שגיאת חיבור: ${error.message}` })
  }
}
