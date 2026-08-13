import type { Question } from '../types'
import { allQuestions } from '../data'
import { hashSeed, seededRandom, shuffle } from './shuffle'

// วันที่ท้องถิ่นในรูป 'YYYY-MM-DD'
export function todayKey(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

// เลือกโจทย์ 10 ข้อประจำวันแบบกำหนดได้ (วันเดียวกันได้ชุดเดียวกันเสมอ)
export function getDailyQuestions(dateKey: string = todayKey(), count = 10): Question[] {
  const rng = seededRandom(hashSeed('daily:' + dateKey))
  return shuffle(allQuestions, rng).slice(0, count)
}

// นับสตรีคแบบไม่รีเซ็ตเมื่อรีเฟรช: ทำต่อวันถัดไป +1, วันเดิมคงเดิม, ข้ามวัน = เริ่มใหม่
export function updateStreak(
  prev: { count: number; lastActiveDate: string },
  today: string = todayKey(),
): { count: number; lastActiveDate: string } {
  if (prev.lastActiveDate === today) return prev

  const yesterday = todayKey(new Date(Date.now() - 24 * 60 * 60 * 1000))
  if (prev.lastActiveDate === yesterday) {
    return { count: prev.count + 1, lastActiveDate: today }
  }
  return { count: 1, lastActiveDate: today }
}
