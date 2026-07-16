import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import Modal from '../components/ui/Modal'
import { UtensilsCrossed, Plus, Trash2, Droplets, Loader2, Send, AlertCircle } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { suggestFoodItems, getAlternativeFoodItems } from '../utils/geminiApi'

function NutritionForm({ onSubmit, onClose, targetCalories }) {
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    totalCalories: '',
    totalProtein: '',
    totalCarbs: '',
    totalFats: '',
    water: '',
    notes: '',
  })
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.totalCalories) return
    onSubmit({
      ...form,
      totalCalories: parseInt(form.totalCalories) || 0,
      totalProtein: parseInt(form.totalProtein) || 0,
      totalCarbs: parseInt(form.totalCarbs) || 0,
      totalFats: parseInt(form.totalFats) || 0,
      water: parseFloat(form.water) || 0,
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
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">
            Total Calories *
            {targetCalories && <span className="text-gray-400 ml-1">(target: {targetCalories})</span>}
          </label>
          <input type="number" min="0" max="8000" value={form.totalCalories}
            onChange={e => set('totalCalories', e.target.value)}
            placeholder="e.g. 2800" required
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Protein (g)</label>
          <input type="number" min="0" value={form.totalProtein} onChange={e => set('totalProtein', e.target.value)}
            placeholder="150"
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Carbs (g)</label>
          <input type="number" min="0" value={form.totalCarbs} onChange={e => set('totalCarbs', e.target.value)}
            placeholder="300"
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Fats (g)</label>
          <input type="number" min="0" value={form.totalFats} onChange={e => set('totalFats', e.target.value)}
            placeholder="80"
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">
          <Droplets className="inline w-3.5 h-3.5 mr-1 text-blue-400" />
          Water Intake (litres)
        </label>
        <input type="number" min="0" max="10" step="0.1" value={form.water}
          onChange={e => set('water', e.target.value)}
          placeholder="e.g. 2.5"
          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Notes (optional)</label>
        <textarea value={form.notes} onChange={e => set('notes', e.target.value)}
          rows={2} placeholder="Meal notes, supplements, how you felt..."
          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
      </div>

      <button type="submit"
        className="w-full py-2.5 bg-green-700 hover:bg-green-600 text-white font-bold rounded-xl transition-colors">
        Log Nutrition
      </button>
    </form>
  )
}

const MACRO_COLORS = ['#16a34a', '#f59e0b', '#3b82f6']

export default function Nutrition() {
  const { nutrition, addNutrition, deleteNutrition, profile } = useApp()
  const [showModal, setShowModal] = useState(false)
  const [calorieInput, setCalorieInput] = useState(profile.targetCalories || '')
  const [foodSuggestions, setFoodSuggestions] = useState('')
  const [suggestionLoading, setSuggestionLoading] = useState(false)
  const [suggestionError, setSuggestionError] = useState('')
  const [chatMessages, setChatMessages] = useState([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [showChat, setShowChat] = useState(false)
  const [dislikedFoods, setDislikedFoods] = useState([])

  const apiKeyMissing = !import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY === 'your_gemini_api_key_here'
  const aiAvailable = !apiKeyMissing

  useEffect(() => {
    setCalorieInput(profile.targetCalories || '')
  }, [profile.targetCalories])

  const recent7 = nutrition.slice(0, 7)
  const avgCal = recent7.length
    ? Math.round(recent7.reduce((s, n) => s + (n.totalCalories || 0), 0) / recent7.length)
    : 0
  const avgProtein = recent7.length
    ? Math.round(recent7.reduce((s, n) => s + (n.totalProtein || 0), 0) / recent7.length)
    : 0
  const avgWater = recent7.length
    ? (recent7.reduce((s, n) => s + (n.water || 0), 0) / recent7.length).toFixed(1)
    : 0

  const calTrend = nutrition.slice(0, 14).reverse().map((n, i) => ({
    day: new Date(n.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    calories: n.totalCalories,
    target: profile.targetCalories || 3000,
  }))

  const avgMacros = recent7.length ? [
    { name: 'Protein', value: Math.round(recent7.reduce((s, n) => s + (n.totalProtein || 0), 0) / recent7.length) },
    { name: 'Carbs', value: Math.round(recent7.reduce((s, n) => s + (n.totalCarbs || 0), 0) / recent7.length) },
    { name: 'Fats', value: Math.round(recent7.reduce((s, n) => s + (n.totalFats || 0), 0) / recent7.length) },
  ] : []

  const target = profile.targetCalories || 3000
  const calAdherence = avgCal > 0 ? Math.round(Math.max(0, 100 - Math.abs((avgCal - target) / target) * 100)) : 0

  const getFallbackSuggestions = (calories) => {
    const rounded = Math.round(calories / 100) * 100
    return `Suggested meals for ${rounded} kcal:\n\n1. Grilled chicken, quinoa, and mixed greens (~520 kcal, 45g protein, 55g carbs, 14g fat) — lean recovery fuel for training and match prep.\n\n2. Turkey avocado sandwich on whole grain bread (~480 kcal, 35g protein, 50g carbs, 18g fat) — balanced energy with healthy fats.\n\n3. Greek yogurt bowl with berries, oats, and honey (~420 kcal, 28g protein, 58g carbs, 10g fat) — excellent pre-workout fuel.\n\n4. Salmon, sweet potato, and steamed broccoli (~610 kcal, 40g protein, 45g carbs, 24g fat) — supports muscle repair and endurance.\n\n5. Banana with almond butter and a protein shake (~390 kcal, 30g protein, 40g carbs, 14g fat) — quick recovery snack after a session.`
  }

  const handleGetSuggestions = async () => {
    const target = Number(calorieInput)
    if (!target || target < 100) {
      setSuggestionError('Enter a valid calorie goal above 100.')
      return
    }

    setSuggestionLoading(true)
    setSuggestionError('')
    setFoodSuggestions('')
    setChatMessages([])
    setDislikedFoods([])
    setShowChat(false)

    try {
      if (aiAvailable) {
        const result = await suggestFoodItems(target, profile)
        setFoodSuggestions(result)
        setShowChat(true)
      } else {
        setFoodSuggestions(getFallbackSuggestions(target))
        setShowChat(false)
      }
    } catch (error) {
      setSuggestionError(error?.message || 'Unable to generate suggestions. Please try again.')
    } finally {
      setSuggestionLoading(false)
    }
  }

  const handleAlternativeRequest = async (e) => {
    e.preventDefault()
    if (!chatInput.trim() || chatLoading) return
    
    const userMessage = chatInput.trim()
    setChatMessages(p => [...p, { role: 'user', text: userMessage }])
    setChatInput('')
    setChatLoading(true)

    try {
      const target = Number(calorieInput)
      const alternatives = await getAlternativeFoodItems(target, dislikedFoods, userMessage, profile)
      setChatMessages(p => [...p, { role: 'ai', text: alternatives }])
      
      // Track mentioned foods as disliked for future requests
      const mentionedFoods = userMessage.toLowerCase().match(/\b(chicken|beef|fish|pasta|rice|bread|etc)\b/g) || []
      setDislikedFoods(p => [...new Set([...p, ...mentionedFoods])])
    } catch (error) {
      setChatMessages(p => [...p, { role: 'ai', text: 'Sorry, I could not generate alternatives. Please try again.' }])
    } finally {
      setChatLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-gray-900">Nutrition Tracker</h2>
          <p className="text-sm text-gray-500">Monitor your daily food intake and hydration</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white font-bold text-sm rounded-xl hover:bg-green-600 transition-colors">
          <Plus className="w-4 h-4" /> Log Day
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Avg Calories', value: avgCal > 0 ? `${avgCal} kcal` : '—', sub: `Target: ${target} kcal` },
          { label: 'Avg Protein', value: avgProtein > 0 ? `${avgProtein}g` : '—', sub: 'Target: 150g+' },
          { label: 'Avg Water', value: avgWater > 0 ? `${avgWater}L` : '—', sub: 'Target: 3L+' },
          { label: 'Cal Adherence', value: avgCal > 0 ? `${calAdherence}%` : '—', sub: 'Last 7 days' },
        ].map(({ label, value, sub }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
            <p className="text-2xl font-black text-green-700">{value}</p>
            <p className="text-xs font-semibold text-gray-600 mt-0.5">{label}</p>
            <p className="text-xs text-gray-400">{sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <div className="grid gap-4 lg:grid-cols-[1.5fr_auto] items-end">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Calorie target for suggestions</label>
            <input type="number" min="100" max="8000" value={calorieInput}
              onChange={e => setCalorieInput(e.target.value)}
              placeholder="e.g. 2800"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
          </div>
          <button type="button" onClick={handleGetSuggestions}
            className="w-full lg:w-auto px-4 py-3 bg-green-700 text-white font-bold rounded-xl hover:bg-green-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={suggestionLoading}>
            {suggestionLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</> : 'Get Food Suggestions'}
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-3">Use AI to receive meal ideas tailored to your desired calorie intake and football performance goals.</p>
        {suggestionError && (
          <p className="text-sm text-red-600 mt-3">{suggestionError}</p>
        )}
        {foodSuggestions && (
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 p-4 border border-emerald-200">
              <p className="text-xs font-semibold text-emerald-700 mb-3">AI FOOD SUGGESTIONS</p>
              <div className="text-sm text-emerald-900 whitespace-pre-wrap leading-relaxed">
                {foodSuggestions}
              </div>
            </div>

            {showChat && aiAvailable && (
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                  <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Ask for alternatives</p>
                  <p className="text-xs text-slate-500 mt-1">Don't like something? Tell me and I'll suggest replacements at the same calories.</p>
                </div>

                <div className="p-4 space-y-3 max-h-64 overflow-y-auto bg-slate-50">
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`rounded-2xl px-4 py-2.5 max-w-xs text-sm ${
                          msg.role === 'user'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="flex justify-start">
                      <div className="rounded-2xl px-4 py-2.5 bg-white border border-slate-200">
                        <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
                      </div>
                    </div>
                  )}
                </div>

                <form onSubmit={handleAlternativeRequest} className="border-t border-slate-200 p-3 bg-white">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="e.g., 'I don't like chicken' or 'I want vegetarian options'"
                      disabled={chatLoading}
                      className="flex-1 rounded-2xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={chatLoading || !chatInput.trim()}
                      className="rounded-2xl bg-emerald-700 p-2.5 text-white hover:bg-emerald-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}
        {!aiAvailable && (
          <div className="mt-3 rounded-2xl border border-amber-100 bg-amber-50 p-3 text-xs text-amber-700">
            AI is not configured. Suggestions are generated from a general nutrition fallback instead.
          </div>
        )}
      </div>

      {nutrition.length >= 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-bold text-gray-700 mb-4">Calorie Trend (Last 14 Days)</h3>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={calTrend}>
                <defs>
                  <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #dcfce7' }} />
                <Area type="monotone" dataKey="calories" stroke="#16a34a" strokeWidth={2}
                  fill="url(#calGrad)" name="Calories" />
                <Area type="monotone" dataKey="target" stroke="#d1fae5" strokeWidth={1.5}
                  strokeDasharray="4 4" fill="none" name="Target" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {avgMacros.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h3 className="text-sm font-bold text-gray-700 mb-4">Average Macro Split (7 days)</h3>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={avgMacros} cx="50%" cy="50%" innerRadius={50} outerRadius={75}
                    paddingAngle={4} dataKey="value">
                    {avgMacros.map((_, i) => <Cell key={i} fill={MACRO_COLORS[i]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => `${v}g`}
                    contentStyle={{ borderRadius: 8, fontSize: 12, border: '1px solid #dcfce7' }} />
                  <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
          <UtensilsCrossed className="w-4 h-4 text-green-600" />
          <h3 className="text-sm font-bold text-gray-700">Nutrition Log</h3>
        </div>
        {nutrition.length === 0 ? (
          <div className="p-10 text-center">
            <UtensilsCrossed className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">No nutrition data logged yet</p>
            <button onClick={() => setShowModal(true)}
              className="mt-3 text-sm text-green-700 font-semibold hover:underline">
              Log today's nutrition →
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {nutrition.map(n => {
              const adherence = profile.targetCalories
                ? Math.round(Math.max(0, 100 - Math.abs((n.totalCalories - profile.targetCalories) / profile.targetCalories) * 100))
                : null
              return (
                <div key={n.id} className="px-5 py-3.5 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                  <div className="w-9 h-9 bg-amber-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <UtensilsCrossed className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900">{n.totalCalories.toLocaleString()} kcal</p>
                    <p className="text-xs text-gray-400">
                      P:{n.totalProtein}g · C:{n.totalCarbs}g · F:{n.totalFats}g
                      {n.water > 0 && ` · 💧 ${n.water}L`}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    {adherence !== null && (
                      <p className={`text-xs font-semibold ${adherence >= 80 ? 'text-green-600' : adherence >= 50 ? 'text-yellow-600' : 'text-red-500'}`}>
                        {adherence}% adherence
                      </p>
                    )}
                    <p className="text-xs text-gray-400">{n.date}</p>
                  </div>
                  <button onClick={() => deleteNutrition(n.id)}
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
        <Modal title="Log Nutrition" onClose={() => setShowModal(false)}>
          <NutritionForm onSubmit={addNutrition} onClose={() => setShowModal(false)}
            targetCalories={profile.targetCalories} />
        </Modal>
      )}
    </div>
  )
}
