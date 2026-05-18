import { useState, useEffect } from 'react'
import AgentCard from '../components/AgentCard'
import PaymentPopup from '../components/PaymentPopup'

const agents = [
  { id: 'shira', name: 'שירה', role: 'המדריכה שלך לניתוח יצירה ספרותית באנגלית', emoji: '📚', color: 'from-purple-500 to-pink-500' },
  { id: 'yossi-vocab', name: 'יוסי (אוצר מילים)', role: 'מדריך לאוצר מילים בכל הרמות', emoji: '📝', color: 'from-blue-500 to-cyan-500' },
  { id: 'tehila', name: 'תהילה', role: 'המדריכה האישית שלך ל-COBE', emoji: '🎤', color: 'from-green-500 to-emerald-500' },
  { id: 'netanel', name: 'נתנאל', role: 'העוזר שלך לכתיבת מאמרים לבגרות', emoji: '✍️', color: 'from-orange-500 to-yellow-500' },
  { id: 'yossi-unseen', name: 'יוסי (אנסינים)', role: 'המדריך לפתירת אנסינים באנגלית', emoji: '🔍', color: 'from-red-500 to-pink-500' },
  { id: 'miller', name: 'המורה מילר', role: 'עזרה בכתיבת בוק ריפורט', emoji: '📖', color: 'from-indigo-500 to-purple-500' },
  { id: 'miri', name: 'מירי', role: 'מדריכה לדקדוק אנגלית', emoji: '🔤', color: 'from-teal-500 to-green-500' },
  { id: 'speakit-biz', name: 'SpeakIT Biz', role: 'אנגלית יומיומית ועסקית', emoji: '💼', color: 'from-gray-600 to-blue-600' },
]

export default function Home() {
  const [showPayment, setShowPayment] = useState(false)
  const [trialUsed, setTrialUsed] = useState(false)

  useEffect(() => {
    const count = parseInt(localStorage.getItem('speakit_trial_count') || '0')
    if (count >= 20) setTrialUsed(true)
  }, [])

  const handleAgentClick = (agentId) => {
    if (trialUsed) {
      setShowPayment(true)
    } else {
      window.location.href = `/chat/${agentId}`
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="text-center py-12 px-4">
        <h1 className="text-5xl font-bold text-blue-900 mb-4">SpeakIT Pro Academy</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          פלטפורמה דיגיטלית ללמידת אנגלית והכנה לבגרויות
        </p>
        <p className="text-lg text-green-600 mt-2 font-semibold">
          🎁 ניסיון ראשון חינם!
        </p>
      </header>

      {/* Agents Grid */}
      <main className="max-w-6xl mx-auto px-4 pb-16">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-8">בחר/י את המנטור שלך:</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {agents.map(agent => (
            <AgentCard
              key={agent.id}
              agent={agent}
              onClick={() => handleAgentClick(agent.id)}
            />
          ))}
        </div>
      </main>

      {/* Payment Popup */}
      {showPayment && <PaymentPopup onClose={() => setShowPayment(false)} />}
    </div>
  )
}
