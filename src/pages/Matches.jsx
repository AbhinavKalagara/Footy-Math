import { useState } from 'react'
import { useApp } from '../context/AppContext'
import Modal from '../components/ui/Modal'
import { Trophy, Plus, Trash2, TrendingUp } from 'lucide-react'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'

const positions = ['Goalkeeper', 'Defender', 'Midfielder', 'Forward', 'Winger', 'Striker']

function MatchForm({ onSubmit, onClose }) {
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    opponent: '',
    result: 'win',
    goalsScored: '',
    goalsConceded: '',
    goals: 0,
    assists: 0,
    minutesPlayed: 90,
    rating: 7,
    notes: '',
  })

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.opponent.trim()) return
    onSubmit({
      ...form,
      goals: parseInt(form.goals) || 0,
      assists: parseInt(form.assists) || 0,
      minutesPlayed: parseInt(form.minutesPlayed) || 90,
      rating: parseFloat(form.rating) || 7,
    })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Date</label>
          <input type="date" value={form.date} onChange={e => set('date', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Opponent *</label>
          <input type="text" value={form.opponent} onChange={e => set('opponent', e.target.value)}
            placeholder="e.g. Real Madrid" required
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Result</label>
        <div className="grid grid-cols-3 gap-2">
          {['win', 'draw', 'loss'].map(r => (
            <button key={r} type="button" onClick={() => set('result', r)}
              className={`py-2 rounded-xl text-sm font-bold border transition-all
                ${form.result === r
                  ? r === 'win' ? 'bg-green-700 border-green-700 text-white'
                    : r === 'draw' ? 'bg-yellow-400 border-yellow-400 text-white'
                    : 'bg-red-500 border-red-500 text-white'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                }`}>
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Score (Your Team)</label>
          <input type="number" min="0" max="20" value={form.goalsScored} onChange={e => set('goalsScored', e.target.value)}
            placeholder="0"
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Score (Opponent)</label>
          <input type="number" min="0" max="20" value={form.goalsConceded} onChange={e => set('goalsConceded', e.target.value)}
            placeholder="0"
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Your Goals</label>
          <input type="number" min="0" max="10" value={form.goals} onChange={e => set('goals', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Assists</label>
          <input type="number" min="0" max="10" value={form.assists} onChange={e => set('assists', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Minutes Played</label>
          <input type="number" min="0" max="120" value={form.minutesPlayed} onChange={e => set('minutesPlayed', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">
          Self Rating: <span className="text-green-700">{form.rating}/10</span>
        </label>
        <input type="range" min="1" max="10" step="0.5" value={form.rating} onChange={e => set('rating', e.target.value)}
          className="w-full accent-green-600" />
        <div className="flex justify-between text-xs text-gray-400 mt-0.5">
          <span>Poor</span><span>Average</span><span>Excellent</span>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Notes (optional)</label>
        <textarea value={form.notes} onChange={e => set('notes', e.target.value)}
          rows={2} placeholder="How did the match go? Key moments..."
          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
      </div>

      <button type="submit"
        className="w-full py-2.5 bg-green-700 hover:bg-green-600 text-white font-bold rounded-xl transition-colors">
        Log Match
      </button>
    </form>
  )
}

export default function Matches() {
  const { matches, addMatch, deleteMatch } = useApp()
  const [showModal, setShowModal] = useState(false)

  const chartData = matches.slice(0, 10).reverse().map((m, i) => ({
    match: `M${i + 1}`,
    goals: m.goals,
    assists: m.assists,
    rating: m.rating,
    opponent: m.opponent,
  }))

  const wins = matches.filter(m => m.result === 'win').length
  const draws = matches.filter(m => m.result === 'draw').length
  const losses = matches.filter(m => m.result === 'loss').length
  const totalGoals = matches.reduce((s, m) => s + (m.goals || 0), 0)
  const totalAssists = matches.reduce((s, m) => s + (m.assists || 0), 0)
  const avgRating = matches.length
    ? (matches.reduce((s, m) => s + (m.rating || 0), 0) / matches.length).toFixed(1)
    : '—'

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-gray-900">Match Tracker</h2>
          <p className="text-sm text-gray-500">Track your match performances and statistics</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white font-bold text-sm rounded-xl hover:bg-green-600 transition-colors">
          <Plus className="w-4 h-4" /> Log Match
        </button>
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: 'Matches', value: matches.length, color: 'text-gray-900' },
          { label: 'Wins', value: wins, color: 'text-green-600' },
          { label: 'Draws', value: draws, color: 'text-yellow-600' },
          { label: 'Losses', value: losses, color: 'text-red-500' },
          { label: 'Goals / Assists', value: `${totalGoals} / ${totalAssists}`, color: 'text-green-700' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-4 text-center shadow-sm">
            <p className={`text-2xl font-black ${color}`}>{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      {matches.length >= 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-bold text-gray-700 mb-4">Goals & Assists per Match</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData} barGap={3}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" vertical={false} />
                <XAxis dataKey="match" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #dcfce7' }}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.opponent || ''} />
                <Bar dataKey="goals" fill="#16a34a" radius={[4, 4, 0, 0]} name="Goals" />
                <Bar dataKey="assists" fill="#86efac" radius={[4, 4, 0, 0]} name="Assists" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-bold text-gray-700 mb-4">Match Rating Trend</h3>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" vertical={false} />
                <XAxis dataKey="match" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #dcfce7' }}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.opponent || ''} />
                <Line type="monotone" dataKey="rating" stroke="#16a34a" strokeWidth={2.5}
                  dot={{ fill: '#16a34a', r: 4 }} activeDot={{ r: 6 }} name="Rating" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Match list */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-green-600" />
          <h3 className="text-sm font-bold text-gray-700">Match History</h3>
        </div>
        {matches.length === 0 ? (
          <div className="p-10 text-center">
            <Trophy className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">No matches logged yet</p>
            <button onClick={() => setShowModal(true)}
              className="mt-3 text-sm text-green-700 font-semibold hover:underline">
              Log your first match →
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {matches.map(m => (
              <div key={m.id} className="px-5 py-3.5 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                <span className={`w-14 text-center py-0.5 rounded-full text-xs font-bold flex-shrink-0
                  ${m.result === 'win' ? 'bg-green-100 text-green-700'
                    : m.result === 'draw' ? 'bg-yellow-50 text-yellow-700'
                    : 'bg-red-50 text-red-600'}`}>
                  {m.result.toUpperCase()}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    vs {m.opponent}
                    {m.goalsScored !== '' && m.goalsConceded !== '' && (
                      <span className="ml-2 text-gray-400 font-normal">{m.goalsScored}–{m.goalsConceded}</span>
                    )}
                  </p>
                  <p className="text-xs text-gray-400">{m.date} · {m.goals}G {m.assists}A · {m.minutesPlayed}min played</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-base font-bold text-gray-800">{m.rating}<span className="text-xs text-gray-400">/10</span></p>
                </div>
                <button onClick={() => deleteMatch(m.id)}
                  className="p-1.5 text-gray-300 hover:text-red-400 transition-colors flex-shrink-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <Modal title="Log a Match" onClose={() => setShowModal(false)}>
          <MatchForm onSubmit={addMatch} onClose={() => setShowModal(false)} />
        </Modal>
      )}
    </div>
  )
}
