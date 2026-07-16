import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { calculatePerformanceScore, calculateTrainingConsistency, calculateNutritionQuality, calculateRecovery, getCurrentTrainingStreak, getScoreColorClass } from '../utils/scoreCalculator'
import { generateInsights, askCoach } from '../utils/geminiApi'
import {
  Sparkles, Send, AlertCircle, ChevronRight,
  Target, TrendingUp, Zap, Star, MessageCircle, Loader2,
} from 'lucide-react'

const priorityConfig = {
  high: { label: 'High Priority', color: 'bg-red-50 border-red-200 text-red-700' },
  medium: { label: 'Medium', color: 'bg-yellow-50 border-yellow-200 text-yellow-700' },
  low: { label: 'Low', color: 'bg-green-50 border-green-200 text-green-700' },
}

const categoryIcons = {
  'Match Performance': '⚽',
  'Training Load': '💪',
  'Nutrition Timing': '🥗',
  'Sleep Quality': '😴',
  'Recovery Strategy': '🔄',
  'Mental Performance': '🧠',
}

function InsightCard({ insight }) {
  const [expanded, setExpanded] = useState(false)
  const pc = priorityConfig[insight.priority] || priorityConfig.medium

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-5 py-4 text-left flex items-center gap-3 hover:bg-gray-50 transition-colors"
      >
        <span className="text-2xl flex-shrink-0">{categoryIcons[insight.category] || '📊'}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${pc.color}`}>
              {pc.label}
            </span>
            <span className="text-xs text-gray-400">{insight.category}</span>
          </div>
          <p className="text-sm font-bold text-gray-900">{insight.title}</p>
        </div>
        <ChevronRight className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${expanded ? 'rotate-90' : ''}`} />
      </button>

      {expanded && (
        <div className="px-5 pb-5 border-t border-gray-50">
          <p className="text-sm text-gray-600 mt-3 leading-relaxed">{insight.description}</p>
          {insight.actionItems?.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-bold text-gray-700 mb-2">Action Items:</p>
              <ul className="space-y-1.5">
                {insight.actionItems.map((a, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0 mt-1.5" />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const SUGGESTED_QUESTIONS = [
  'How can I improve my stamina?',
  'What should I eat before a match?',
  'How much sleep do I need?',
  'Tips for better positioning',
]

export default function Insights() {
  const { profile, matches, trainings, nutrition, sleep } = useApp()
  const [insightsData, setInsightsData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [chatMessages, setChatMessages] = useState([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)

  const performanceScore = calculatePerformanceScore(matches, trainings, nutrition, sleep)
  const hasData = matches.length || trainings.length || nutrition.length || sleep.length

  const trainingConsistency = calculateTrainingConsistency(trainings)
  const nutritionQuality = calculateNutritionQuality(nutrition)
  const recovery = calculateRecovery(sleep)
  const streak = getCurrentTrainingStreak(trainings)

  const apiKeyMissing = !import.meta.env.VITE_GEMINI_API_KEY ||
    import.meta.env.VITE_GEMINI_API_KEY === 'your_gemini_api_key_here'

  const handleGenerate = async () => {
    setLoading(true)
    setError('')
    try {
      const result = await generateInsights({ profile, matches, trainings, nutrition, sleep, performanceScore })
      setInsightsData(result)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  // Auto-generate insights when data changes (debounced)
  useEffect(() => {
    if (apiKeyMissing) return
    if (!hasData) { setInsightsData(null); return }
    const t = setTimeout(() => {
      if (!loading) handleGenerate()
    }, 1400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, matches.length, trainings.length, nutrition.length, sleep.length])

  const handleChat = async (e) => {
    e.preventDefault()
    if (!chatInput.trim() || chatLoading) return
    const q = chatInput.trim()
    setChatMessages(p => [...p, { role: 'user', text: q }])
    setChatInput('')
    setChatLoading(true)
    try {
      const answer = await askCoach(q, { profile, score: performanceScore.total })
      setChatMessages(p => [...p, { role: 'ai', text: answer }])
    } catch {
      setChatMessages(p => [...p, { role: 'ai', text: 'Sorry, I could not process that. Please try again.' }])
    } finally {
      setChatLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-xl font-black text-gray-900">AI Insights</h2>
        <p className="text-sm text-gray-500">Powered by AI — your personal performance coach</p>
      </div>

      {/* Quick performance bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400">Football Development Score</p>
            <p className={`text-2xl font-black ${getScoreColorClass(performanceScore.total)}`}>{performanceScore.total}</p>
            <p className="text-xs text-gray-500 mt-1">{performanceScore.breakdown.matchScore}M · {performanceScore.breakdown.trainingScore}T · {performanceScore.breakdown.nutritionScore}N · {performanceScore.breakdown.sleepScore}R</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">Training streak</p>
            <p className="font-bold text-lg">{streak}d</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <p className="text-xs text-gray-400">Training Consistency</p>
          <div className="flex items-center justify-between mt-2">
            <p className="font-bold text-lg">{trainingConsistency.sessionsPerWeek}/wk</p>
            <p className="text-sm text-gray-500">Consistency: {trainingConsistency.consistency}%</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <p className="text-xs text-gray-400">Recovery & Nutrition</p>
          <div className="mt-2 space-y-1">
            <p className="text-sm">Sleep: <span className="font-bold">{recovery.avgHours}h</span> · Score: <span className="font-bold">{recovery.sleepScore}</span></p>
            <p className="text-sm">Nutrition Score: <span className="font-bold">{nutritionQuality.nutritionScore}</span></p>
          </div>
        </div>
      </div>

      {/* Alerts */}
      <div className="space-y-2">
        {trainingConsistency.sessionsPerWeek < 1.5 && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <div>
              <p className="text-sm font-bold text-red-800">Training frequency is low</p>
              <p className="text-xs text-red-700">Try to increase weekly sessions to maintain progress.</p>
            </div>
          </div>
        )}

        {nutritionQuality.nutritionScore < 50 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600" />
            <div>
              <p className="text-sm font-bold text-amber-800">Nutrition needs attention</p>
              <p className="text-xs text-amber-700">Your recent logs suggest energy or protein intake may be insufficient.</p>
            </div>
          </div>
        )}

        {recovery.sleepScore < 50 && (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-sm font-bold text-blue-800">Recovery is poor</p>
              <p className="text-xs text-blue-700">Improve sleep duration/quality to see better training gains.</p>
            </div>
          </div>
        )}
      </div>

      {apiKeyMissing && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-amber-800">AI API key not configured</p>
            <p className="text-xs text-amber-700 mt-1">
              Add <code className="font-mono bg-amber-100 px-1 rounded">VITE_GEMINI_API_KEY</code> to your{' '}
              <code className="font-mono bg-amber-100 px-1 rounded">.env</code> file and restart the dev server.
              Get a free key at <span className="font-semibold">aistudio.google.com</span>.
            </p>
          </div>
        </div>
      )}

      {!hasData && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-blue-800">Not enough data yet</p>
            <p className="text-xs text-blue-600 mt-0.5">
              Log some matches, training sessions, nutrition, and sleep for meaningful AI insights.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Generate button */}
      {!apiKeyMissing && (
        <button onClick={handleGenerate} disabled={loading}
          className="flex items-center gap-3 px-5 py-3 bg-green-700 text-white font-bold rounded-xl hover:bg-green-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors">
          {loading
            ? <><Loader2 className="w-5 h-5 animate-spin" /> Analysing your performance...</>
            : <><Sparkles className="w-5 h-5" /> {insightsData ? 'Regenerate Insights' : 'Generate AI Insights'}</>
          }
        </button>
      )}

      {/* Insights output */}
      {insightsData && (
        <div className="space-y-5">
          <div className="bg-gradient-to-br from-green-800 to-green-700 rounded-2xl p-5 text-white">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-green-300" />
              <h3 className="font-bold text-base">AI Assessment</h3>
            </div>
            <p className="text-green-100 text-sm leading-relaxed">{insightsData.overallAssessment}</p>
            <p className="mt-4 text-green-200 italic text-sm">"{insightsData.motivationalMessage}"</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-3">
                <Star className="w-4 h-4 text-green-600" />
                <h3 className="text-sm font-bold text-gray-700">Key Strengths</h3>
              </div>
              <ul className="space-y-2">
                {insightsData.keyStrengths?.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="w-5 h-5 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-gray-700">Areas to Improve</h3>
              </div>
              <ul className="space-y-2">
                {insightsData.areasForImprovement?.map((a, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="w-5 h-5 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</span>
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {insightsData.weeklyGoals?.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-4 h-4 text-green-600" />
                <h3 className="text-sm font-bold text-gray-700">This Week's Goals</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {insightsData.weeklyGoals.map((g, i) => (
                  <div key={i} className="flex items-start gap-2.5 p-3 bg-green-50 rounded-xl">
                    <Zap className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-gray-700">{g}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-sm font-bold text-gray-700 mb-3">Detailed Insights</h3>
            <div className="space-y-3">
              {insightsData.insights?.map((insight, i) => (
                <InsightCard key={i} insight={insight} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* AI Coach chat */}
      {!apiKeyMissing && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-green-600" />
            <h3 className="text-sm font-bold text-gray-700">Ask Your AI Coach</h3>
          </div>
          <div className="p-5">
            {chatMessages.length === 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {SUGGESTED_QUESTIONS.map(q => (
                  <button key={q} onClick={() => setChatInput(q)}
                    className="px-3 py-1.5 bg-gray-100 hover:bg-green-50 hover:text-green-700 text-gray-600 text-xs font-medium rounded-lg transition-colors">
                    {q}
                  </button>
                ))}
              </div>
            )}

            {chatMessages.length > 0 && (
              <div className="space-y-3 mb-4 max-h-72 overflow-y-auto">
                {chatMessages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm
                      ${m.role === 'user'
                        ? 'bg-green-700 text-white rounded-br-sm'
                        : 'bg-gray-100 text-gray-800 rounded-bl-sm'}`}>
                      {m.text}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 px-4 py-2.5 rounded-2xl rounded-bl-sm">
                      <Loader2 className="w-4 h-4 animate-spin text-green-600" />
                    </div>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleChat} className="flex gap-2">
              <input
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Ask about your performance, nutrition, training..."
                className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <button type="submit" disabled={!chatInput.trim() || chatLoading}
                className="p-2.5 bg-green-700 text-white rounded-xl hover:bg-green-600 disabled:opacity-50 transition-colors">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
