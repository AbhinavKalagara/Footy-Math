import { useState } from 'react'
import { useApp } from '../context/AppContext'
import Modal from '../components/ui/Modal'
import { Moon, Plus, Trash2, Sun } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts'

const qualities = [
  { value: 'poor', label: 'Poor', emoji: '😴', color: 'bg-red-50 border-red-200 text-red-700' },
  { value: 'fair', label: 'Fair', emoji: '😐', color: 'bg-yellow-50 border-yellow-200 text-yellow-700' },
  { value: 'good', label: 'Good', emoji: '😊', color: 'bg-green-50 border-green-200 text-green-700' },
  { value: 'excellent', label: 'Excellent', emoji: '😁', color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
]

function calcDuration(bedtime, wakeTime) {
  if (!bedtime || !wakeTime) return 0
  const [bh, bm] = bedtime.split(':').map(Number)
  const [wh, wm] = wakeTime.split(':').map(Number)
  let diff = (wh * 60 + wm) - (bh * 60 + bm)
  if (diff < 0) diff += 24 * 60
  return parseFloat((diff / 60).toFixed(1))
}

function SleepForm({ onSubmit, onClose }) {
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    bedtime: '22:30',
    wakeTime: '06:30',
    quality: 'good',
    notes: '',
  })
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const duration = calcDuration(form.bedtime, form.wakeTime)

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({ ...form, duration })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Date</label>
        <input type="date" value={form.date} onChange={e => set('date', e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">
            <Moon className="inline w-3.5 h-3.5 mr-1 text-indigo-400" />
            Bedtime
          </label>
          <input type="time" value={form.bedtime} onChange={e => set('bedtime', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">
            <Sun className="inline w-3.5 h-3.5 mr-1 text-amber-400" />
            Wake Time
          </label>
          <input type="time" value={form.wakeTime} onChange={e => set('wakeTime', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
      </div>

      {duration > 0 && (
        <div className={`px-4 py-2.5 rounded-xl text-center text-sm font-semibold
          ${duration >= 7 && duration <= 9 ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'}`}>
          Sleep Duration: {duration} hours
          {duration >= 7 && duration <= 9 ? ' ✓ Optimal' : duration < 7 ? ' ⚠ Below recommended' : ' ⚠ Slightly long'}
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Sleep Quality</label>
        <div className="grid grid-cols-4 gap-2">
          {qualities.map(({ value, label, emoji, color }) => (
            <button key={value} type="button" onClick={() => set('quality', value)}
              className={`py-2.5 rounded-xl text-xs font-bold border transition-all flex flex-col items-center gap-0.5
                ${form.quality === value ? 'bg-green-700 border-green-700 text-white' : `${color}`}`}>
              <span className="text-base">{emoji}</span>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Notes (optional)</label>
        <textarea value={form.notes} onChange={e => set('notes', e.target.value)}
          rows={2} placeholder="Did you wake up during the night? Stress levels?"
          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
      </div>

      <button type="submit"
        className="w-full py-2.5 bg-green-700 hover:bg-green-600 text-white font-bold rounded-xl transition-colors">
        Log Sleep
      </button>
    </form>
  )
}

const qualityColorMap = {
  poor: '#f87171',
  fair: '#fbbf24',
  good: '#4ade80',
  excellent: '#16a34a',
}

export default function Sleep() {
  const { sleep, addSleep, deleteSleep, profile } = useApp()
  const [showModal, setShowModal] = useState(false)

  const recent7 = sleep.slice(0, 7)
  const avgDuration = recent7.length
    ? (recent7.reduce((s, e) => s + (e.duration || 0), 0) / recent7.length).toFixed(1)
    : 0

  const qualityCounts = qualities.reduce((acc, q) => {
    acc[q.value] = sleep.filter(s => s.quality === q.value).length
    return acc
  }, {})

  const chartData = sleep.slice(0, 14).reverse().map(s => ({
    date: new Date(s.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    duration: s.duration,
    qualityScore: { poor: 1, fair: 2, good: 3, excellent: 4 }[s.quality] || 0,
    fill: qualityColorMap[s.quality] || '#16a34a',
  }))

  const target = profile.targetSleep || 8

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-gray-900">Sleep & Recovery</h2>
          <p className="text-sm text-gray-500">Track your sleep patterns for optimal recovery</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white font-bold text-sm rounded-xl hover:bg-green-600 transition-colors">
          <Plus className="w-4 h-4" /> Log Sleep
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Avg Duration', value: avgDuration > 0 ? `${avgDuration}h` : '—', sub: `Target: ${target}h` },
          { label: 'Nights Logged', value: sleep.length, sub: 'All time' },
          { label: 'Good/Excellent', value: qualityCounts.good + qualityCounts.excellent, sub: 'Nights of quality sleep' },
          { label: 'Sleep Debt', value: avgDuration > 0 ? `${Math.max(0, target - parseFloat(avgDuration)).toFixed(1)}h` : '—', sub: 'Per night avg deficit' },
        ].map(({ label, value, sub }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
            <p className="text-2xl font-black text-violet-700">{value}</p>
            <p className="text-xs font-semibold text-gray-600 mt-0.5">{label}</p>
            <p className="text-xs text-gray-400">{sub}</p>
          </div>
        ))}
      </div>

      {sleep.length >= 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-bold text-gray-700 mb-4">Sleep Duration Trend</h3>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f5f3ff" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 12]} tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #e9d5ff' }}
                  formatter={(v) => [`${v}h`, 'Duration']} />
                <ReferenceLine y={target} stroke="#16a34a" strokeDasharray="4 4" label={{ value: 'Target', position: 'right', fontSize: 10, fill: '#16a34a' }} />
                <Area type="monotone" dataKey="duration" stroke="#7c3aed" strokeWidth={2.5}
                  fill="url(#sleepGrad)" name="Hours" dot={{ fill: '#7c3aed', r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-bold text-gray-700 mb-4">Sleep Quality Distribution</h3>
            <div className="space-y-3">
              {qualities.map(({ value, label, emoji }) => {
                const count = qualityCounts[value] || 0
                const pct = sleep.length ? Math.round((count / sleep.length) * 100) : 0
                return (
                  <div key={value} className="flex items-center gap-3">
                    <span className="text-base w-6">{emoji}</span>
                    <span className="text-xs font-semibold text-gray-600 w-16">{label}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: qualityColorMap[value] }} />
                    </div>
                    <span className="text-xs text-gray-500 w-8 text-right">{count}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
          <Moon className="w-4 h-4 text-violet-600" />
          <h3 className="text-sm font-bold text-gray-700">Sleep Log</h3>
        </div>
        {sleep.length === 0 ? (
          <div className="p-10 text-center">
            <Moon className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">No sleep data logged yet</p>
            <button onClick={() => setShowModal(true)}
              className="mt-3 text-sm text-green-700 font-semibold hover:underline">
              Log last night's sleep →
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {sleep.map(s => {
              const q = qualities.find(q => q.value === s.quality)
              return (
                <div key={s.id} className="px-5 py-3.5 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                  <div className="text-2xl flex-shrink-0">{q?.emoji || '😴'}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900">
                      {s.duration}h sleep
                      <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full ${
                        s.quality === 'excellent' ? 'bg-emerald-100 text-emerald-700'
                        : s.quality === 'good' ? 'bg-green-100 text-green-700'
                        : s.quality === 'fair' ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-600'
                      }`}>{q?.label}</span>
                    </p>
                    <p className="text-xs text-gray-400">
                      {s.bedtime} → {s.wakeTime} · {s.date}
                    </p>
                  </div>
                  <button onClick={() => deleteSleep(s.id)}
                    className="p-1.5 text-gray-300 hover:text-red-400 transition-colors flex-shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {showModal && (
        <Modal title="Log Sleep" onClose={() => setShowModal(false)}>
          <SleepForm onSubmit={addSleep} onClose={() => setShowModal(false)} />
        </Modal>
      )}
    </div>
  )
}
