import { useLocation } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { calculatePerformanceScore, getScoreLabel } from '../../utils/scoreCalculator'
import { Calendar } from 'lucide-react'

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/matches': 'Match Tracker',
  '/training': 'Training Log',
  '/nutrition': 'Nutrition',
  '/sleep': 'Sleep & Recovery',
  '/insights': 'AI Insights',
  '/profile': 'Player Profile',
}

export default function Header() {
  const location = useLocation()
  const { matches, trainings, nutrition, sleep } = useApp()
  const { total } = calculatePerformanceScore(matches, trainings, nutrition, sleep)
  const title = pageTitles[location.pathname] || 'FootyMath Pro'

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  const scoreColor = total >= 70 ? 'bg-green-100 text-green-700 border-green-200'
    : total >= 50 ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
    : total > 0 ? 'bg-red-50 text-red-600 border-red-200'
    : 'bg-gray-100 text-gray-500 border-gray-200'

  return (
    <header className="bg-white border-b border-gray-100 px-6 py-3.5 flex items-center justify-between flex-shrink-0">
      <div>
        <h1 className="text-lg font-bold text-gray-900">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-1.5 text-gray-400 text-sm">
          <Calendar className="w-4 h-4" />
          <span>{today}</span>
        </div>
        <div className={`px-3 py-1 rounded-full border text-xs font-semibold ${scoreColor}`}>
          Score: {total > 0 ? `${total} — ${getScoreLabel(total)}` : 'No data yet'}
        </div>
      </div>
    </header>
  )
}
