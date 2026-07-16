export function calculatePerformanceScore(matches, trainings, nutrition, sleep) {
  const matchScore = calcMatchScore(matches)
  const trainingScore = calcTrainingScore(trainings)
  const nutritionScore = calcNutritionScore(nutrition)
  const sleepScore = calcSleepScore(sleep)

  const total = Math.round(matchScore * 0.30 + trainingScore * 0.25 + nutritionScore * 0.25 + sleepScore * 0.20)

  return { total, breakdown: { matchScore, trainingScore, nutritionScore, sleepScore } }
}

function calcMatchScore(matches) {
  if (!matches.length) return 0
  const recent = matches.slice(0, 5)
  let score = 0
  recent.forEach(m => {
    score += ((m.rating || 5) / 10) * 50
    score += Math.min(m.goals || 0, 3) * 8
    score += Math.min(m.assists || 0, 3) * 5
    if (m.result === 'win') score += 12
    else if (m.result === 'draw') score += 6
    if ((m.minutesPlayed || 0) >= 70) score += 5
  })
  return Math.min(100, Math.round(score / recent.length))
}

function calcTrainingScore(trainings) {
  if (!trainings.length) return 0
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - 14)
  const recent = trainings.filter(t => new Date(t.date) >= cutoff)
  if (!recent.length) return 0
  const sessionsPerWeek = recent.length / 2
  const intensityMap = { low: 40, medium: 65, high: 90, recovery: 30 }
  const avgIntensity = recent.reduce((s, t) => s + (intensityMap[t.intensity] || 50), 0) / recent.length
  const consistency = Math.min(100, (sessionsPerWeek / 5) * 100)
  return Math.round(consistency * 0.6 + avgIntensity * 0.4)
}

function calcNutritionScore(nutrition) {
  if (!nutrition.length) return 0
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - 7)
  const recent = nutrition.filter(n => new Date(n.date) >= cutoff)
  if (!recent.length) return 0
  const avgCal = recent.reduce((s, n) => s + (n.totalCalories || 0), 0) / recent.length
  const avgProtein = recent.reduce((s, n) => s + (n.totalProtein || 0), 0) / recent.length
  const avgWater = recent.reduce((s, n) => s + (n.water || 0), 0) / recent.length
  const calScore = avgCal >= 2500 && avgCal <= 3800 ? 100 : avgCal < 1800 ? 30 : 60
  const proteinScore = Math.min(100, (avgProtein / 150) * 100)
  const waterScore = Math.min(100, (avgWater / 3) * 100)
  return Math.round(calScore * 0.45 + proteinScore * 0.35 + waterScore * 0.20)
}

function calcSleepScore(sleep) {
  if (!sleep.length) return 0
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - 7)
  const recent = sleep.filter(s => new Date(s.date) >= cutoff)
  if (!recent.length) return 0
  const avgDuration = recent.reduce((s, e) => s + (e.duration || 0), 0) / recent.length
  const qualityMap = { poor: 20, fair: 50, good: 80, excellent: 100 }
  const avgQuality = recent.reduce((s, e) => s + (qualityMap[e.quality] || 50), 0) / recent.length
  const durationScore = avgDuration >= 7 && avgDuration <= 9 ? 100
    : avgDuration < 5 ? 20
    : avgDuration < 7 ? 50 + (avgDuration - 5) * 25
    : 80
  return Math.round(durationScore * 0.55 + avgQuality * 0.45)
}

export function getScoreLabel(score) {
  if (score >= 90) return 'Elite'
  if (score >= 80) return 'Excellent'
  if (score >= 70) return 'Good'
  if (score >= 55) return 'Average'
  if (score >= 30) return 'Below Average'
  if (score > 0) return 'Needs Work'
  return 'No Data'
}

export function getScoreColorClass(score) {
  if (score >= 70) return 'text-green-600'
  if (score >= 50) return 'text-yellow-500'
  return 'text-red-500'
}

export function getScoreStrokeColor(score) {
  if (score >= 70) return '#16a34a'
  if (score >= 50) return '#eab308'
  return '#ef4444'
}

// Additional helper metrics for the AI coach UI
export function calculateTrainingConsistency(trainings) {
  if (!trainings.length) return { sessionsPerWeek: 0, consistency: 0 }
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - 28) // 4 weeks
  const recent = trainings.filter(t => new Date(t.date) >= cutoff)
  if (!recent.length) return { sessionsPerWeek: 0, consistency: 0 }
  const weeks = 4
  const sessionsPerWeek = recent.length / weeks
  const consistency = Math.min(100, (sessionsPerWeek / 5) * 100)
  return { sessionsPerWeek: Math.round(sessionsPerWeek * 10) / 10, consistency: Math.round(consistency) }
}

export function calculateNutritionQuality(nutrition) {
  // reuse calcNutritionScore logic for a quick quality metric
  const score = calcNutritionScore(nutrition)
  return { nutritionScore: score, label: getScoreLabel(score) }
}

export function calculateRecovery(sleep) {
  const score = calcSleepScore(sleep)
  // estimate average hours
  if (!sleep.length) return { sleepScore: 0, avgHours: 0 }
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - 7)
  const recent = sleep.filter(s => new Date(s.date) >= cutoff)
  const avgHours = recent.length ? (recent.reduce((s, e) => s + (e.duration || 0), 0) / recent.length) : 0
  return { sleepScore: score, avgHours: Math.round(avgHours * 10) / 10 }
}

export function getCurrentTrainingStreak(trainings) {
  if (!trainings.length) return 0
  // Build a set of dates (YYYY-MM-DD) when training occurred
  const days = new Set(trainings.map(t => new Date(t.date).toISOString().slice(0, 10)))
  let streak = 0
  const today = new Date()
  for (let i = 0; i < 30; i++) {
    const d = new Date()
    d.setDate(today.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    if (days.has(key)) streak++
    else break
  }
  return streak
}
