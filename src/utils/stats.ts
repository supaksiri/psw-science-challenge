import type { ProgressData, Subject } from '../types'
import { allQuestions, getQuestionsBySubject } from '../data'
import { createDefaultQuestionProgress } from './storage'

export interface Stats {
  total: number
  answered: number
  untried: number
  correctNow: number
  accuracy: number // 0–100
  mastered: number
  learning: number
  review: number
  bookmarked: number
  totalStars: number
  maxStars: number
}

export function computeStats(data: ProgressData, subject?: Subject): Stats {
  const pool = subject ? getQuestionsBySubject(subject) : allQuestions
  let answered = 0
  let correctNow = 0
  let mastered = 0
  let learning = 0
  let review = 0
  let bookmarked = 0
  let totalStars = 0

  for (const q of pool) {
    const p = data.questions[q.id] ?? createDefaultQuestionProgress()
    if (p.attempts > 0) answered++
    if (p.lastCorrect === true) correctNow++
    if (p.mastery === 'mastered') mastered++
    else if (p.mastery === 'learning') learning++
    else if (p.mastery === 'review') review++
    if (p.bookmarked) bookmarked++
    totalStars += p.bestStars
  }

  return {
    total: pool.length,
    answered,
    untried: pool.length - answered,
    correctNow,
    accuracy: answered > 0 ? Math.round((correctNow / answered) * 100) : 0,
    mastered,
    learning,
    review,
    bookmarked,
    totalStars,
    maxStars: pool.length * 3,
  }
}

export interface TopicStat {
  topic: string
  total: number
  answered: number
  correct: number
  accuracy: number
}

// สถิติรายหัวข้อ ใช้วิเคราะห์จุดแข็ง-จุดอ่อน
export function computeTopicStats(data: ProgressData, subject?: Subject): TopicStat[] {
  const pool = subject ? getQuestionsBySubject(subject) : allQuestions
  const map = new Map<string, { total: number; answered: number; correct: number }>()

  for (const q of pool) {
    const entry = map.get(q.topic) ?? { total: 0, answered: 0, correct: 0 }
    entry.total++
    const p = data.questions[q.id]
    if (p && p.attempts > 0) {
      entry.answered++
      if (p.lastCorrect === true) entry.correct++
    }
    map.set(q.topic, entry)
  }

  return Array.from(map.entries())
    .map(([topic, v]) => ({
      topic,
      total: v.total,
      answered: v.answered,
      correct: v.correct,
      accuracy: v.answered > 0 ? Math.round((v.correct / v.answered) * 100) : 0,
    }))
    .sort((a, b) => a.topic.localeCompare(b.topic))
}
