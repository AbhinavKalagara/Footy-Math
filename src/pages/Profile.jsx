import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { User, Save, CheckCircle2, Target, Activity, Mail, LogOut } from 'lucide-react'

const positions = [
  'Goalkeeper', 'Centre-Back', 'Full-Back', 'Wing-Back',
  'Defensive Midfielder', 'Central Midfielder', 'Attacking Midfielder',
  'Winger', 'Striker', 'Forward',
]

export default function Profile() {
  const { profile, setProfile } = useApp()
  const { user, signOut } = useAuth()
  const [form, setForm] = useState(profile)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => { setForm(profile) }, [profile])

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await setProfile(form)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } finally {
      setSaving(false)
    }
  }

  const inputClass = 'w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500'
  const labelClass = 'block text-xs font-semibold text-gray-600 mb-1.5'

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-xl font-black text-gray-900">Player Profile</h2>
        <p className="text-sm text-gray-500">Your profile personalises AI insights and performance scoring</p>
      </div>

      {/* Avatar card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-green-700 rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-white font-black text-2xl">
                {form.name ? form.name.charAt(0).toUpperCase() : '?'}
              </span>
            )}
          </div>
          <div>
            <p className="font-black text-gray-900 text-lg">{form.name || 'Your Name'}</p>
            <p className="text-gray-500 text-sm">{form.position}{form.club ? ` · ${form.club}` : ''}</p>
            <div className="flex items-center gap-1.5 mt-1">
              <Mail className="w-3.5 h-3.5 text-gray-400" />
              <p className="text-gray-400 text-xs">{user?.email}</p>
            </div>
          </div>
        </div>
        <button onClick={signOut}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-500 hover:text-red-500 border border-gray-200 hover:border-red-200 rounded-xl transition-colors">
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Personal info */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-4 h-4 text-green-600" />
            <h3 className="text-sm font-bold text-gray-700">Personal Information</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Full Name</label>
              <input type="text" value={form.name} onChange={e => set('name', e.target.value)}
                placeholder="John Doe" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Age</label>
              <input type="number" min="10" max="50" value={form.age} onChange={e => set('age', e.target.value)}
                placeholder="22" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Club / Team</label>
              <input type="text" value={form.club} onChange={e => set('club', e.target.value)}
                placeholder="FC Barcelona" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Position</label>
              <select value={form.position} onChange={e => set('position', e.target.value)} className={inputClass}>
                {positions.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Height (cm)</label>
              <input type="number" min="140" max="220" value={form.height} onChange={e => set('height', e.target.value)}
                placeholder="180" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Weight (kg)</label>
              <input type="number" min="40" max="150" value={form.weight} onChange={e => set('weight', e.target.value)}
                placeholder="75" className={inputClass} />
            </div>
          </div>
        </div>

        {/* Targets */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-4 h-4 text-green-600" />
            <h3 className="text-sm font-bold text-gray-700">Performance Targets</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Daily Calorie Target (kcal)</label>
              <input type="number" min="1500" max="6000" value={form.targetCalories}
                onChange={e => set('targetCalories', parseInt(e.target.value) || 3000)}
                placeholder="3000" className={inputClass} />
              <p className="text-xs text-gray-400 mt-1">Recommended for footballers: 2,800–3,500 kcal</p>
            </div>
            <div>
              <label className={labelClass}>Sleep Target (hours)</label>
              <input type="number" min="6" max="12" step="0.5" value={form.targetSleep}
                onChange={e => set('targetSleep', parseFloat(e.target.value) || 8)}
                placeholder="8" className={inputClass} />
              <p className="text-xs text-gray-400 mt-1">Recommended for athletes: 7–9 hours</p>
            </div>
          </div>
        </div>

        {/* Score explanation */}
        <div className="bg-green-50 border border-green-100 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-4 h-4 text-green-700" />
            <h3 className="text-sm font-bold text-green-800">How Your Score is Calculated</h3>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs text-green-700">
            {[
              { label: 'Match Performance', pct: '30%', desc: 'Goals, assists, rating, results (last 5 matches)' },
              { label: 'Training', pct: '25%', desc: 'Consistency and intensity (last 2 weeks)' },
              { label: 'Nutrition', pct: '25%', desc: 'Calorie adherence, protein, hydration (last 7 days)' },
              { label: 'Sleep & Recovery', pct: '20%', desc: 'Duration and quality (last 7 days)' },
            ].map(({ label, pct, desc }) => (
              <div key={label} className="bg-white/60 rounded-xl p-3">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-bold">{label}</span>
                  <span className="font-black text-green-800">{pct}</span>
                </div>
                <p className="text-green-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        <button type="submit" disabled={saving}
          className={`w-full py-3 font-bold rounded-xl transition-all flex items-center justify-center gap-2
            ${saved ? 'bg-green-100 text-green-700' : 'bg-green-700 hover:bg-green-600 text-white'}`}>
          {saved
            ? <><CheckCircle2 className="w-5 h-5" /> Saved to Firebase!</>
            : saving
              ? 'Saving...'
              : <><Save className="w-5 h-5" /> Save Profile</>
          }
        </button>
      </form>
    </div>
  )
}
