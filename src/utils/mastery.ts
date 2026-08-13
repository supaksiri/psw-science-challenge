import type { MasteryState, QuestionProgress } from '../types'

// ดาวจากผลการตอบ 1 ครั้ง: ตอบผิด 0 ดาว, ถูกโดยไม่เปิดคำใบ้ 3, เปิด 1 ใบ้ 2, เปิด 2 ใบ้ 1
export function computeStars(isCorrect: boolean, hintsUsed: number): number {
  if (!isCorrect) return 0
  if (hintsUsed <= 0) return 3
  if (hintsUsed === 1) return 2
  return 1
}

export const MASTERY_META: Record<MasteryState, { label: string; icon: string; color: string }> = {
  new: { label: 'ยังไม่ทำ', icon: '⚪', color: 'var(--text-dim)' },
  learning: { label: 'กำลังเรียนรู้', icon: '🟡', color: 'var(--warn)' },
  mastered: { label: 'เชี่ยวชาญ', icon: '🟢', color: 'var(--good)' },
  review: { label: 'ต้องทบทวน', icon: '🔴', color: 'var(--bad)' },
}

// อัปเดตสถานะข้อหนึ่งหลังตอบ ตามกฎ:
// - ตอบผิด -> review
// - ตอบถูกโดยไม่เปิดคำใบ้ -> mastered (รวมกรณีเคยผิดมาก่อนแล้วกลับมาถูกแบบไม่ใบ้)
// - ตอบถูกโดยเปิดคำใบ้ -> learning
export function applyAnswer(
  prev: QuestionProgress,
  isCorrect: boolean,
  hintsUsed: number,
): QuestionProgress {
  const stars = computeStars(isCorrect, hintsUsed)
  let mastery: MasteryState
  if (!isCorrect) {
    mastery = 'review'
  } else if (hintsUsed <= 0) {
    mastery = 'mastered'
  } else {
    mastery = 'learning'
  }

  return {
    attempts: prev.attempts + 1,
    lastCorrect: isCorrect,
    everCorrect: prev.everCorrect || isCorrect,
    everWrong: prev.everWrong || !isCorrect,
    hintsUsedLast: hintsUsed,
    bestStars: Math.max(prev.bestStars, stars),
    mastery,
    bookmarked: prev.bookmarked,
  }
}
