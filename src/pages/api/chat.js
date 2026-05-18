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
  const groqKey = process.env.GROQ_API_KEY
  const geminiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY

  if (!groqKey && (!geminiKey || geminiKey === 'placeholder')) {
    return res.status(500).json({ reply: 'חסר מפתח API. הכניסי GROQ_API_KEY או NEXT_PUBLIC_GEMINI_API_KEY בקובץ .env.local' })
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
    let reply = ''

    if (groqKey) {
      // Use Groq (free, fast)
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${groqKey}`
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: contextMessage.split('Student says:')[0] },
            ...chatHistory.map(h => ({ role: h.role === 'model' ? 'assistant' : 'user', content: h.parts[0].text })),
            { role: 'user', content: message }
          ],
          max_tokens: 500
        })
      })
      const data = await response.json()
      if (data.error) {
        return res.status(500).json({ reply: `שגיאה: ${data.error.message}` })
      }
      reply = data.choices?.[0]?.message?.content || 'לא הצלחתי לקבל תשובה.'
    } else if (geminiKey && geminiKey !== 'placeholder') {
      // Fallback to Gemini
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`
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
        return res.status(500).json({ reply: `שגיאה מ-Gemini: ${data.error.message}` })
      }
      reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'לא הצלחתי לקבל תשובה.'
    } else {
      return res.status(500).json({ reply: 'חסר מפתח API. הכניסי GROQ_API_KEY או NEXT_PUBLIC_GEMINI_API_KEY בקובץ .env.local' })
    }

    res.status(200).json({ reply })
  } catch (error) {
    console.error('API error:', error.message || error)
    res.status(500).json({ reply: `שגיאת חיבור: ${error.message}` })
  }
}
