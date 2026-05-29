import { useState } from 'react'
import { useApp } from '../context/AppContext'
import Modal from '../components/ui/Modal'
import { Dumbbell, Plus, Trash2, Flame } from 'lucide-react'
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

const trainingTypes = ['Tactical', 'Physical', 'Technical', 'Recovery', 'Strength', 'Cardio', 'Shooting', 'Dribbling']
const intensities = [
  { value: 'recovery', label: 'Recovery', color: 'bg-blue-100 text-blue-700' },
  { value: 'low', label: 'Low', color: 'bg-green-100 text-green-700' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'high', label: 'High', color: 'bg-red-100 text-red-600' },
]

function TrainingForm({ onSubmit, onClose }) {
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'Technical',
    duration: 60,
    intensity: 'medium',
    focus: '',
    notes: '',
  })
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({ ...form, duration: parseInt(form.duration) || 60 })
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
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Duration (minutes)</label>
          <input type="number" min="5" max="300" value={form.duration} onChange={e => set('duration', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Training Type</label>
        <div className="flex flex-wrap gap-2">
          {trainingTypes.map(t => (
            <button key={t} type="button" onClick={() => set('type', t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all
                ${form.type === t ? 'bg-green-700 border-green-700 text-white' : 'bg-white border-gray-200 text-gray-600 hover:border-green-300'}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Intensity</label>
        <div className="grid grid-cols-4 gap-2">
          {intensities.map(({ value, label, color }) => (
            <button key={value} type="button" onClick={() => set('intensity', value)}
              className={`py-2 rounded-xl text-xs font-bold border transition-all
                ${form.intensity === value ? 'bg-green-700 border-green-700 text-white' : 'bg-white border-gray-200 text-gray-600 hover:border-green-300'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Focus Areas (optional)</label>
        <input type="text" value={form.focus} onChange={e => set('focus', e.target.value)}
          placeholder="e.g. Passing, First touch, Positioning"
          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Notes (optional)</label>
        <textarea value={form.notes} onChange={e => set('notes', e.target.value)}
          rows={2} placeholder="How did the session go?"
          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
      </div>

      <button type="submit"
        className="w-full py-2.5 bg-green-700 hover:bg-green-600 text-white font-bold rounded-xl transition-colors">
        Log Session
      </button>
    </form>
  )
}

const intensityColors = {
  recovery: '#93c5fd',
  low: '#86efac',
  medium: '#fde047',
  high: '#f87171',
}

export default function Training() {
  const { trainings, addTraining, deleteTraining } = useApp()
  const [showModal, setShowModal] = useState(false)

  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - 28)
  const last4Weeks = trainings.filter(t => new Date(t.date) >= cutoff)

  const weeklyData = Array.from({ length: 4 }, (_, w) => {
    const weekStart = new Date()
    weekStart.setDate(weekStart.getDate() - (3 - w) * 7 - 6)
    const weekEnd = new Date()
    weekEnd.setDate(weekEnd.getDate() - (3 - w) * 7)
    const weekSessions = last4Weeks.filter(t => {
      const d = new Date(t.date)
      return d >= weekStart && d <= weekEnd
    })
    return {
      week: `W${w + 1}`,
      sessions: weekSessions.length,
      avgDuration: weekSessions.length
        ? Math.round(weekSessions.reduce((s, t) => s + (t.duration || 0), 0) / weekSessions.length)
        : 0,
    }
  })

  const typeDistribution = trainingTypes
    .map(t => ({ name: t, value: trainings.filter(s => s.type === t).length }))
    .filter(t => t.value > 0)

  const PIE_COLORS = ['#16a34a', '#166534', '#4ade80', '#86efac', '#15803d', '#22c55e', '#14532d', '#bbf7d0']

  const totalMinutes = trainings.reduce((s, t) => s + (t.duration || 0), 0)
  const thisWeekSessions = trainings.filter(t => {
    const d = new Date()
    d.setDate(d.getDate() - 7)
    return new Date(t.date) >= d
  }).length

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-gray-900">Training Log</h2>
          <p className="text-sm text-gray-500">Track your training sessions and workload</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white font-bold text-sm rounded-xl hover:bg-green-600 transition-colors">
          <Plus className="w-4 h-4" /> Log Session
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total Sessions', value: trainings.length },
          { label: 'This Week', value: thisWeekSessions },
          { label: 'Total Minutes', value: totalMinutes },
          { label: 'Avg Duration', value: trainings.length ? `${Math.round(totalMinutes / trainings.length)}m` : '—' },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
            <p className="text-2xl font-black text-green-700">{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {trainings.length >= 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-bold text-gray-700 mb-4">Sessions per Week (Last 4 Weeks)</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #dcfce7' }} />
                <Bar dataKey="sessions" fill="#16a34a" radius={[4, 4, 0, 0]} name="Sessions" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {typeDistribution.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h3 className="text-sm font-bold text-gray-700 mb-4">Training Type Distribution</h3>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={typeDistribution} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                    paddingAngle={3} dataKey="value">
                    {typeDistribution.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                  <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
          <Dumbbell className="w-4 h-4 text-green-600" />
          <h3 className="text-sm font-bold text-gray-700">Session Log</h3>
        </div>
        {trainings.length === 0 ? (
          <div className="p-10 text-center">
            <Dumbbell className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">No training sessions logged yet</p>
            <button onClick={() => setShowModal(true)}
              className="mt-3 text-sm text-green-700 font-semibold hover:underline">
              Log your first session →
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {trainings.map(t => {
              const intensityInfo = intensities.find(i => i.value === t.intensity)
              return (
                <div key={t.id} className="px-5 py-3.5 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                  <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Flame className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900">{t.type} Training</p>
                    <p className="text-xs text-gray-400">
                      {t.date} · {t.duration}min
                      {t.focus && ` · ${t.focus}`}
                    </p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold flex-shrink-0 ${intensityInfo?.color || 'bg-gray-100 text-gray-600'}`}>
                    {intensityInfo?.label || t.intensity}
                  </span>
                  <button onClick={() => deleteTraining(t.id)}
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
        <Modal title="Log Training Session" onClose={() => setShowModal(false)}>
          <TrainingForm onSubmit={addTraining} onClose={() => setShowModal(false)} />
        </Modal>
      )}
    </div>
  )
}
