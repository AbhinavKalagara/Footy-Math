import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Trophy, Dumbbell, UtensilsCrossed, Moon, Sparkles, User, ChevronRight, LogOut } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'
import { calculatePerformanceScore } from '../../utils/scoreCalculator'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/matches', icon: Trophy, label: 'Matches' },
  { to: '/training', icon: Dumbbell, label: 'Training' },
  { to: '/nutrition', icon: UtensilsCrossed, label: 'Nutrition' },
  { to: '/sleep', icon: Moon, label: 'Sleep' },
  { to: '/insights', icon: Sparkles, label: 'AI Insights' },
  { to: '/profile', icon: User, label: 'Profile' },
]

export default function Sidebar() {
  const { profile, matches, trainings, nutrition, sleep } = useApp()
  const { user, signOut } = useAuth()
  const { total } = calculatePerformanceScore(matches, trainings, nutrition, sleep)

  const displayName = profile.name || user?.displayName || user?.email?.split('@')[0] || 'Player'
  const initial = displayName.charAt(0).toUpperCase()

  return (
    <aside className="w-64 bg-green-900 text-white flex flex-col h-screen flex-shrink-0">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-green-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-green-400 rounded-xl flex items-center justify-center flex-shrink-0">
            <span className="text-green-950 font-black text-base">⚽</span>
          </div>
          <div>
            <p className="font-black text-white text-sm leading-tight">FootyMath</p>
            <p className="font-black text-green-400 text-sm leading-tight">Pro</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="px-3 mb-2 text-xs font-semibold text-green-500 uppercase tracking-wider">Menu</p>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group
              ${isActive
                ? 'bg-green-700 text-white shadow-sm'
                : 'text-green-200 hover:bg-green-800 hover:text-white'}`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-green-300' : 'text-green-400 group-hover:text-green-300'}`} />
                <span className="flex-1">{label}</span>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-green-400" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User + sign out */}
      <div className="px-3 py-4 border-t border-green-800 space-y-2">
        <div className="flex items-center gap-3 px-3 py-2.5 bg-green-800 rounded-xl">
          <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
            {user?.photoURL ? (
              <img src={user.photoURL} alt={displayName} className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <span className="text-white font-bold text-xs">{initial}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-semibold truncate">{displayName}</p>
            <p className="text-green-400 text-xs truncate">{profile.position || 'No position set'}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-green-300 font-bold text-xs">{total}</p>
            <p className="text-green-500 text-xs">score</p>
          </div>
        </div>

        <button
          onClick={signOut}
          className="flex items-center gap-2 w-full px-3 py-2 text-green-300 hover:text-white hover:bg-green-800 rounded-xl text-xs font-medium transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </button>
      </div>
    </aside>
  )
}
