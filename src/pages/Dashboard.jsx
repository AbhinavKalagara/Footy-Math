import { useApp } from '../context/AppContext'
import { calculatePerformanceScore, getScoreLabel, getScoreStrokeColor } from '../utils/scoreCalculator'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'
import { Trophy, Dumbbell, UtensilsCrossed, Moon, TrendingUp, Activity, Zap, Target } from 'lucide-react'
import { Link } from 'react-router-dom'

function ScoreGauge({ score }) {
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const filled = (score / 100) * circumference
  const strokeColor = getScoreStrokeColor(score)

  return (
    <div className="relative w-44 h-44 mx-auto">
      <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#dcfce7" strokeWidth="13" />
        <circle
          cx="70" cy="70" r={radius} fill="none"
          stroke={strokeColor} strokeWidth="13"
          strokeDasharray={`${filled} ${circumference}`}
          strokeLinecap="round"
          className="transition-all duration-700 ease-in-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-black text-gray-900 leading-none">{score}</span>
        <span className="text-xs font-semibold text-gray-500 mt-1">{getScoreLabel(score)}</span>
      </div>
    </div>
  )
}

function EmptyState({ icon: Icon, message, to, cta }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <Icon className="w-10 h-10 text-gray-200 mb-3" />
      <p className="text-sm text-gray-400 mb-3">{message}</p>
      <Link to={to} className="text-xs font-semibold text-green-700 hover:text-green-800 underline underline-offset-2">
        {cta}
      </Link>
    </div>
  )
}

export default function Dashboard() {
  const { profile, matches, trainings, nutrition, sleep } = useApp()
  const { total, breakdown } = calculatePerformanceScore(matches, trainings, nutrition, sleep)

  const recentMatches = matches.slice(0, 5)
  const recentTrainings = trainings.slice(0, 5)

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const dateStr = d.toISOString().split('T')[0]
    const label = d.toLocaleDateString('en-US', { weekday: 'short' })
    const hasTraining = trainings.some(t => t.date === dateStr)
    const sleepEntry = sleep.find(s => s.date === dateStr)
    const qualityMap = { poor: 25, fair: 50, good: 75, excellent: 100 }
    return {
      day: label,
      training: hasTraining ? 1 : 0,
      sleep: sleepEntry ? (qualityMap[sleepEntry.quality] || 50) : 0,
    }
  })

  const breakdownItems = [
    { label: 'Match Performance', score: breakdown.matchScore, icon: Trophy, color: '#16a34a', bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-100' },
    { label: 'Training', score: breakdown.trainingScore, icon: Dumbbell, color: '#0891b2', bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-100' },
    { label: 'Nutrition', score: breakdown.nutritionScore, icon: UtensilsCrossed, color: '#d97706', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-100' },
    { label: 'Sleep', score: breakdown.sleepScore, icon: Moon, color: '#7c3aed', bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-100' },
  ]

  const quickStats = [
    {
      label: 'Matches Played',
      value: matches.length,
      sub: matches.length ? `${matches.filter(m => m.result === 'win').length}W ${matches.filter(m => m.result === 'draw').length}D ${matches.filter(m => m.result === 'loss').length}L` : 'No matches yet',
      icon: Trophy, color: 'text-green-600', bg: 'bg-green-50',
    },
    {
      label: 'Training Sessions',
      value: trainings.length,
      sub: trainings.length ? `${trainings.filter(t => { const d = new Date(); d.setDate(d.getDate() - 7); return new Date(t.date) >= d }).length} this week` : 'No sessions yet',
      icon: Dumbbell, color: 'text-cyan-600', bg: 'bg-cyan-50',
    },
    {
      label: 'Avg Sleep',
      value: sleep.length ? `${(sleep.slice(0, 7).reduce((s, e) => s + (e.duration || 0), 0) / Math.min(sleep.length, 7)).toFixed(1)}h` : '—',
      sub: sleep.length ? 'last 7 days' : 'No sleep logged',
      icon: Moon, color: 'text-violet-600', bg: 'bg-violet-50',
    },
    {
      label: 'Avg Calories',
      value: nutrition.length ? `${Math.round(nutrition.slice(0, 7).reduce((s, n) => s + (n.totalCalories || 0), 0) / Math.min(nutrition.length, 7))}` : '—',
      sub: nutrition.length ? 'kcal/day (7-day avg)' : 'No nutrition logged',
      icon: UtensilsCrossed, color: 'text-amber-600', bg: 'bg-amber-50',
    },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-gray-900">
            {profile.name ? `Welcome back, ${profile.name.split(' ')[0]}! 👋` : 'Welcome to FootyMath Pro!'}
          </h2>
          <p className="text-gray-500 mt-0.5 text-sm">
            {profile.position && profile.club ? `${profile.position} · ${profile.club}` : 'Set up your profile to get started'}
          </p>
        </div>
        {!profile.name && (
          <Link to="/profile" className="px-4 py-2 bg-green-700 text-white text-sm font-semibold rounded-xl hover:bg-green-600 transition-colors">
            Set Up Profile
          </Link>
        )}
      </div>

      {/* Score + Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col items-center">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-green-600" />
            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Performance Score</h3>
          </div>
          <ScoreGauge score={total} />
          <p className="mt-4 text-xs text-gray-400 text-center">Based on last 7–14 days of logged data</p>
          {total === 0 && (
            <p className="mt-2 text-xs text-green-600 text-center font-medium">Start logging data to see your score</p>
          )}
        </div>

        <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-4 h-4 text-green-600" />
            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Score Breakdown</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {breakdownItems.map(({ label, score, icon: Icon, color, bg, text, border }) => (
              <div key={label} className={`${bg} border ${border} rounded-xl p-4`}>
                <div className="flex items-start justify-between mb-2">
                  <Icon className={`w-5 h-5 ${text}`} />
                  <span className={`text-2xl font-black ${text}`}>{score}</span>
                </div>
                <p className="text-xs font-semibold text-gray-600 mb-2">{label}</p>
                <div className="bg-white/70 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${score}%`, backgroundColor: color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {quickStats.map(({ label, value, sub, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center mb-3`}>
              <Icon className={`w-4.5 h-4.5 ${color}`} />
            </div>
            <p className="text-2xl font-black text-gray-900">{value}</p>
            <p className="text-xs font-semibold text-gray-600 mt-0.5">{label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      {/* Weekly chart + recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Weekly activity chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-green-600" />
            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Weekly Activity</h3>
          </div>
          {trainings.length || sleep.length ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={last7Days} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ background: '#fff', border: '1px solid #dcfce7', borderRadius: 8, fontSize: 12 }}
                  formatter={(v, n) => [n === 'sleep' ? `${v}%` : v ? 'Yes' : 'No', n === 'sleep' ? 'Sleep quality' : 'Trained']}
                />
                <Bar dataKey="sleep" fill="#7c3aed" radius={[4, 4, 0, 0]} name="Sleep quality" opacity={0.8} />
                <Bar dataKey="training" fill="#16a34a" radius={[4, 4, 0, 0]} name="Trained" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState icon={TrendingUp} message="Log training and sleep to see your weekly activity" to="/training" cta="Log a training session" />
          )}
        </div>

        {/* Recent matches */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-green-600" />
              <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Recent Matches</h3>
            </div>
            <Link to="/matches" className="text-xs text-green-700 font-semibold hover:underline">View all</Link>
          </div>
          {recentMatches.length ? (
            <div className="space-y-2.5">
              {recentMatches.map(m => (
                <div key={m.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <span className={`w-16 text-center py-0.5 rounded-full text-xs font-bold flex-shrink-0
                    ${m.result === 'win' ? 'bg-green-100 text-green-700'
                      : m.result === 'draw' ? 'bg-yellow-50 text-yellow-700'
                      : 'bg-red-50 text-red-600'}`}>
                    {m.result.toUpperCase()}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">vs {m.opponent}</p>
                    <p className="text-xs text-gray-400">{m.goals}G {m.assists}A · {m.minutesPlayed}min</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-gray-700">{m.rating}<span className="text-xs text-gray-400">/10</span></p>
                    <p className="text-xs text-gray-400">{m.date}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={Trophy} message="No matches logged yet" to="/matches" cta="Log your first match" />
          )}
        </div>
      </div>

      {/* AI Insight CTA */}
      <div className="bg-gradient-to-r from-green-800 to-green-700 rounded-2xl p-5 flex items-center justify-between">
        <div>
          <h3 className="text-white font-bold text-base">Get AI-Powered Insights</h3>
          <p className="text-green-200 text-sm mt-0.5">Let AI analyze your performance and suggest improvements</p>
        </div>
        <Link to="/insights" className="px-4 py-2 bg-white text-green-800 font-bold text-sm rounded-xl hover:bg-green-50 transition-colors flex-shrink-0">
          View Insights →
        </Link>
      </div>
    </div>
  )
}
