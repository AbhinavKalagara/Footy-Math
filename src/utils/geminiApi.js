import { GoogleGenerativeAI } from '@google/generative-ai'

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const MODEL = 'gemini-2.5-flash-lite'

function getModel() {
  if (!API_KEY || API_KEY === 'your_gemini_api_key_here') {
    throw new Error('Gemini API key is not configured. Add VITE_GEMINI_API_KEY to your .env file.')
  }
  return new GoogleGenerativeAI(API_KEY).getGenerativeModel({ model: MODEL })
}

export async function generateInsights({ profile, matches, trainings, nutrition, sleep, performanceScore }) {
  const model = getModel()

  const prompt = `You are an elite football performance coach and sports scientist. Analyze the following player data and provide precise, actionable insights. Be specific, data-driven, and encouraging.

PLAYER PROFILE:
- Name: ${profile.name || 'Player'}
- Position: ${profile.position || 'Midfielder'}
- Age: ${profile.age || 'N/A'} years | Height: ${profile.height || 'N/A'}cm | Weight: ${profile.weight || 'N/A'}kg
- Club: ${profile.club || 'N/A'}

PERFORMANCE SCORE: ${performanceScore.total}/100
- Match Performance: ${performanceScore.breakdown.matchScore}/100
- Training: ${performanceScore.breakdown.trainingScore}/100
- Nutrition: ${performanceScore.breakdown.nutritionScore}/100
- Sleep & Recovery: ${performanceScore.breakdown.sleepScore}/100

RECENT MATCHES (last 5):
${matches.slice(0, 5).map(m => `- vs ${m.opponent} (${m.date}): ${m.result.toUpperCase()}, ${m.goals}G ${m.assists}A, ${m.minutesPlayed}min, Rating: ${m.rating}/10`).join('\n') || 'No match data available.'}

TRAINING SESSIONS (last 10):
${trainings.slice(0, 10).map(t => `- ${t.date}: ${t.type} | ${t.duration}min | ${t.intensity} intensity${t.focus ? ` | Focus: ${t.focus}` : ''}`).join('\n') || 'No training data available.'}

NUTRITION LOG (last 7 days):
${nutrition.slice(0, 7).map(n => `- ${n.date}: ${n.totalCalories}kcal | P:${n.totalProtein}g C:${n.totalCarbs}g F:${n.totalFats}g | Water: ${n.water}L`).join('\n') || 'No nutrition data available.'}

SLEEP LOG (last 7 days):
${sleep.slice(0, 7).map(s => `- ${s.date}: ${s.duration}hrs | Quality: ${s.quality}`).join('\n') || 'No sleep data available.'}

Return ONLY valid JSON with this exact structure (no markdown, no extra text):
{
  "overallAssessment": "3-4 sentence comprehensive assessment",
  "keyStrengths": ["strength 1", "strength 2", "strength 3"],
  "areasForImprovement": ["area 1", "area 2", "area 3"],
  "insights": [
    {
      "category": "Match Performance",
      "title": "Concise insight title",
      "description": "2-3 sentence detailed analysis with specific data references",
      "priority": "high",
      "actionItems": ["action 1", "action 2"]
    }
  ],
  "weeklyGoals": ["goal 1", "goal 2", "goal 3", "goal 4"],
  "motivationalMessage": "Personalized 1-2 sentence motivational message"
}

Provide exactly 6 insights covering: Match Performance, Training Load, Nutrition Timing, Sleep Quality, Recovery Strategy, Mental Performance. Priority must be: high, medium, or low.`

  const result = await model.generateContent(prompt)
  const text = result.response.text().trim()
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('Could not parse AI response. Please try again.')
  return JSON.parse(jsonMatch[0])
}

export async function askCoach(question, context) {
  const model = getModel()

  const prompt = `You are an elite football performance coach. Answer this player's question concisely and helpfully.

Player context: Position: ${context.profile?.position || 'Unknown'}, Performance Score: ${context.score}/100

Question: ${question}

Give a direct, practical answer in 2-4 sentences. Focus on actionable advice specific to football.`

  const result = await model.generateContent(prompt)
  return result.response.text()
}

export async function getAlternativeFoodItems(calorieTarget, dislikedFoods, userPreference, profile) {
  const model = getModel()
  const dislikedList = dislikedFoods && dislikedFoods.length > 0 ? `Avoid these foods: ${dislikedFoods.join(', ')}.` : ''
  const prompt = `You are a football nutrition coach. A player (${profile.position || 'football player'}, ${profile.height || 'unknown'}cm, ${profile.weight || 'unknown'}kg) needs alternative food suggestions for ${calorieTarget} kcal.

${dislikedList}

User's preference or concern: ${userPreference}

Provide 3-4 alternative food items or meals that:
- Fit the ${calorieTarget} kcal target
- Are DIFFERENT from any foods they mentioned disliking
- Support football performance (energy, recovery, or strength)
- Match their preference or address their concern

For each suggestion, include the approximate calories and brief reason why it's good for football.`

  // Try API with a small retry; if API fails (503/network), fall back to a local generator
  try {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const result = await model.generateContent(prompt)
        const text = result.response.text().trim()
        if (text) return text
      } catch (err) {
        if (attempt === 2) throw err
        await new Promise(r => setTimeout(r, 500 * attempt))
      }
    }
  } catch (err) {
    console.warn('Gemini getAlternativeFoodItems failed, returning local fallback:', err?.message || err)
    return getLocalAlternatives(calorieTarget, dislikedFoods, userPreference, profile)
  }
}

function getLocalAlternatives(calorieTarget, dislikedFoods = [], userPreference = '', profile = {}) {
  const proteins = ['chicken', 'turkey', 'salmon', 'tuna', 'tofu', 'lentils', 'beans', 'eggs', 'Greek yogurt']
  const carbs = ['brown rice', 'quinoa', 'sweet potato', 'whole grain pasta', 'oats', 'whole grain bread']
  const fats = ['avocado', 'olive oil', 'almonds', 'peanut butter', 'walnuts']

  const avoid = new Set((dislikedFoods || []).map(d => d.toLowerCase()))
  const pick = (arr) => arr.find(i => !avoid.has(i.toLowerCase())) || arr[0]

  const p1 = pick(proteins)
  const c1 = pick(carbs)
  const f1 = pick(fats)

  const base = Math.max(150, Math.round(calorieTarget / 3))

  const suggestions = [
    `${p1.charAt(0).toUpperCase() + p1.slice(1)} with ${c1} and a side salad (~${base} kcal) — ${p1} provides lean protein for recovery and ${c1} supplies sustained carbohydrate energy.`,
    `Protein bowl: ${p1}, ${c1}, roasted ${f1} (~${base} kcal) — balanced macros for post-training muscle repair.`,
    `Quick option: ${p1} wrap on whole grain bread with avocado (~${base} kcal) — portable, carbohydrate-focused fuel for pre-match energy.`,
    `Snack: Greek yogurt with oats and fruit (~${base} kcal) — fast-digesting carbs and protein for recovery or between sessions.`
  ]

  if (userPreference && userPreference.length > 3) {
    suggestions.push(`Note: Preference — ${userPreference}. Adjust suggestions to match this preference.`)
  }

  return suggestions.join('\n\n')
}

export async function suggestFoodItems(calorieTarget, profile) {
  const model = getModel()
  const prompt = `You are a football nutrition coach. A player (${profile.position || 'football player'}, ${profile.height || 'unknown'}cm, ${profile.weight || 'unknown'}kg) wants meal or snack suggestions for approximately ${calorieTarget} kcal.

Provide 4 suggestions (meals or snacks). For each suggestion include:
- A short title
- Approximate calories
- Estimated macros (Protein g / Carbs g / Fats g)
- One brief sentence why it's good for football performance (energy, recovery, or strength)

Return plain text only, list each suggestion separated by a blank line. Keep answers concise.`
  try {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const result = await model.generateContent(prompt)
        const text = result.response.text().trim()
        if (text) return text
      } catch (err) {
        if (attempt === 2) throw err
        await new Promise(r => setTimeout(r, 500 * attempt))
      }
    }
  } catch (err) {
    console.warn('Gemini suggestFoodItems failed, returning local fallback:', err?.message || err)
    return getLocalAlternatives(calorieTarget, [], '', profile)
  }
}

