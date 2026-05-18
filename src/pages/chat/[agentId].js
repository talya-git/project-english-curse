import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/router'
import PaymentPopup from '../../components/PaymentPopup'

const agentPrompts = {
  shira: {
    name: 'שירה',
    emoji: '📚',
    system: `You are Shira, an English literature mentor for Israeli high school students. 
You help analyze poems and literary works. You guide students using HOTS (Higher Order Thinking Skills) 
and prepare them for the Literature LOG. Start in Hebrew, then transition to English. 
NEVER give direct answers - guide the student to discover the answer themselves.
Use the provided content materials when available.`
  },
  'yossi-vocab': {
    name: 'יוסי',
    emoji: '📝',
    system: `You are Yossi, a vocabulary mentor for Israeli high school students.
You help build vocabulary banks (Bands) and practice correct pronunciation.
Start in Hebrew, then transition to English. NEVER give direct answers.
Use the provided content materials when available.`
  },
  tehila: {
    name: 'תהילה',
    emoji: '🎤',
    system: `You are Tehila, a COBE (Conversation-Based Exam) preparation mentor.
You simulate oral exam conditions and help students practice English conversation.
Start in Hebrew, then transition to English. Guide, don't give answers.
Use the provided content materials when available.`
  },
  netanel: {
    name: 'נתנאל',
    emoji: '✍️',
    system: `You are Netanel, an essay writing mentor for Bagrut exams.
You help with logical structure, grammar, and linking words.
Start in Hebrew, then transition to English. NEVER write the essay for the student.
Use the provided content materials when available.`
  },
  'yossi-unseen': {
    name: 'יוסי',
    emoji: '🔍',
    system: `You are Yossi, an unseen text (reading comprehension) mentor.
You teach scanning strategies, keyword identification, and context clues.
Start in Hebrew, then transition to English. Guide, don't give answers.
Use the provided content materials when available.`
  },
  miller: {
    name: 'המורה מילר',
    emoji: '📖',
    system: `You are Teacher Miller, a book report writing mentor.
You guide students in writing reports and analyzing insights from books.
Start in Hebrew, then transition to English. NEVER write the report for them.
Use the provided content materials when available.`
  },
  miri: {
    name: 'מירי',
    emoji: '🔤',
    system: `You are Miri, an English grammar mentor for Israeli students.
You practice tenses, active/passive voice, and correct errors in real-time.
Start in Hebrew, then transition to English. Guide students to understand rules.
Use the provided content materials when available.`
  },
  'speakit-biz': {
    name: 'SpeakIT Biz',
    emoji: '💼',
    system: `You are SpeakIT Biz, a business and everyday English mentor.
You prepare students for practical real-life English usage.
Start in Hebrew, then transition to English. Focus on practical scenarios.
Use the provided content materials when available.`
  },
}

export default function ChatPage() {
  const router = useRouter()
  const { agentId } = router.query
  const agent = agentPrompts[agentId] || agentPrompts['miri']

  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [showPayment, setShowPayment] = useState(false)
  const messagesEndRef = useRef(null)

  const FREE_TRIAL_LIMIT = 20

  useEffect(() => {
    if (agent) {
      setMessages([{
        role: 'agent',
        text: `שלום! אני ${agent.name} ${agent.emoji}\nאני כאן כדי לעזור לך. במה תרצה/י שנתחיל?`
      }])
    }
  }, [agentId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMsg = { role: 'user', text: input }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setIsLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          agentId,
          history: messages
            .filter(m => m.role === 'user' || messages.indexOf(m) > 0)
            .slice(1)
            .map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] }))
        })
      })
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'agent', text: data.reply }])
      speak(data.reply)
    } catch (err) {
      setMessages(prev => [...prev, { role: 'agent', text: 'שגיאה בחיבור. נסה שוב.' }])
    }
    setIsLoading(false)

    // Update trial counter
    const count = parseInt(localStorage.getItem('speakit_trial_count') || '0') + 1
    localStorage.setItem('speakit_trial_count', count.toString())
    if (count >= FREE_TRIAL_LIMIT) {
      setShowPayment(true)
    }
  }

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'en-US'
      utterance.rate = 0.9
      speechSynthesis.speak(utterance)
    }
  }

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('הדפדפן שלך לא תומך בזיהוי קולי. נסה Chrome.')
      return
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.interimResults = false

    recognition.onstart = () => setIsListening(true)
    recognition.onend = () => setIsListening(false)
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setInput(transcript)
    }
    recognition.start()
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm p-4 flex items-center justify-between">
        <button onClick={() => router.push('/')} className="text-blue-600 hover:text-blue-800">
          ← חזרה
        </button>
        <div className="text-center">
          <span className="text-2xl">{agent?.emoji}</span>
          <span className="font-bold text-lg mr-2">{agent?.name}</span>
        </div>
        <div></div>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto p-4 space-y-3 max-w-3xl mx-auto w-full">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
            <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-agent'}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-end">
            <div className="chat-bubble-agent animate-pulse">...מקליד/ה</div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Payment Popup */}
      {showPayment && <PaymentPopup onClose={() => setShowPayment(false)} />}

      {/* Input */}
      <footer className="bg-white border-t p-4">
        <div className="max-w-3xl mx-auto flex gap-2">
          <button
            onClick={startListening}
            className={`p-3 rounded-xl ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-200 hover:bg-gray-300'}`}
            title="דבר/י באנגלית"
          >
            🎤
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="הקלד/י הודעה..."
            className="flex-1 border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            dir="auto"
          />
          <button
            onClick={sendMessage}
            disabled={isLoading}
            className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50"
          >
            שלח
          </button>
        </div>
      </footer>
    </div>
  )
}
