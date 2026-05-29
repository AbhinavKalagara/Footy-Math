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
