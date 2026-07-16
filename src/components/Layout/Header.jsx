import { useLocation } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { calculatePerformanceScore, getScoreLabel } from '../../utils/scoreCalculator'
import { Calendar, Menu, ChevronLeft, ChevronRight } from 'lucide-react'

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/matches': 'Match Tracker',
  '/training': 'Training Log',
  '/nutrition': 'Nutrition',
  '/sleep': 'Sleep & Recovery',
  '/insights': 'AI Insights',
  '/profile': 'Player Profile',
}

export default function Header({ onToggleMobile, sidebarCollapsed, onToggleSidebar }) {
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
    <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-3 md:px-6 md:py-4 flex-shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobile}
          className="md:hidden inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-2 text-slate-700 shadow-sm transition hover:bg-slate-50"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <button
          onClick={onToggleSidebar}
          className="hidden md:inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          <span>{sidebarCollapsed ? 'Expand' : 'Collapse'}</span>
        </button>
        <div>
          <h1 className="text-lg font-bold text-slate-900">{title}</h1>
          <p className="text-xs text-slate-500">{today}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className={`px-3 py-1 rounded-full border text-xs font-semibold ${scoreColor}`}>
          {total > 0 ? `Score ${total} • ${getScoreLabel(total)}` : 'No data yet'}
        </div>
      </div>
    </header>
  )
}
