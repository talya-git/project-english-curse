export default function AgentCard({ agent, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`bg-gradient-to-br ${agent.color} rounded-2xl p-6 text-white shadow-lg hover:scale-105 transition-transform duration-200 text-right w-full`}
    >
      <div className="text-4xl mb-3">{agent.emoji}</div>
      <h3 className="text-xl font-bold mb-2">{agent.name}</h3>
      <p className="text-sm opacity-90">{agent.role}</p>
    </button>
  )
}
