import { useCallback, useMemo, useState } from 'react'
import type { ChoiceId, PracticeMode, Question, SessionAnswer } from '../types'
import { computeStars } from '../utils/mastery'
import { useProgress } from './useProgress'

export interface SessionSummary {
  total: number
  answeredCount: number
  correctCount: number
  percent: number
  answers: (SessionAnswer | undefined)[]
  questions: Question[]
}

export function useSession(questions: Question[], mode: PracticeMode) {
  const { recordAnswer } = useProgress()
  const isMock = mode === 'mock'

  const [idx, setIdx] = useState(0)
  const [selectedByIdx, setSelectedByIdx] = useState<Record<number, ChoiceId | null>>({})
  const [hintsByIdx, setHintsByIdx] = useState<Record<number, number>>({})
  const [revealedByIdx, setRevealedByIdx] = useState<Record<number, boolean>>({})
  const [finished, setFinished] = useState(false)

  const total = questions.length
  const current = questions[idx]
  const selected = selectedByIdx[idx] ?? null
  const hintsShown = hintsByIdx[idx] ?? 0
  const revealed = revealedByIdx[idx] ?? false
  const isFirst = idx === 0
  const isLast = idx === total - 1

  const buildAnswer = useCallback(
    (i: number): SessionAnswer | undefined => {
      const sel = selectedByIdx[i]
      if (sel === undefined) return undefined
      const q = questions[i]
      const isCorrect = sel === q.correctAnswer
      const hints = hintsByIdx[i] ?? 0
      return { questionId: q.id, selected: sel, isCorrect, hintsUsed: hints, stars: computeStars(isCorrect, hints) }
    },
    [selectedByIdx, hintsByIdx, questions],
  )

  const answers = useMemo(
    () => Array.from({ length: total }, (_, i) => buildAnswer(i)),
    [total, buildAnswer],
  )

  const answeredCount = answers.filter((a) => a && a.selected !== null).length

  const select = useCallback(
    (id: ChoiceId) => {
      if (revealedByIdx[idx]) return
      setSelectedByIdx((m) => ({ ...m, [idx]: id }))
    },
    [idx, revealedByIdx],
  )

  const showHint = useCallback(() => {
    if (isMock || revealedByIdx[idx]) return
    setHintsByIdx((m) => ({ ...m, [idx]: Math.min(2, (m[idx] ?? 0) + 1) }))
  }, [idx, isMock, revealedByIdx])

  // โหมดฝึก: ตรวจคำตอบข้อปัจจุบัน แล้วบันทึกผลทันที
  const submit = useCallback(() => {
    const sel = selectedByIdx[idx]
    if (sel === undefined || sel === null || revealedByIdx[idx]) return
    const q = questions[idx]
    const isCorrect = sel === q.correctAnswer
    recordAnswer(q.id, isCorrect, hintsByIdx[idx] ?? 0)
    setRevealedByIdx((m) => ({ ...m, [idx]: true }))
  }, [idx, selectedByIdx, hintsByIdx, revealedByIdx, questions, recordAnswer])

  const goTo = useCallback((i: number) => setIdx(Math.max(0, Math.min(total - 1, i))), [total])
  const next = useCallback(() => setIdx((i) => Math.min(total - 1, i + 1)), [total])
  const prev = useCallback(() => setIdx((i) => Math.max(0, i - 1)), [])

  // โหมดสอบ: ส่งคำตอบทั้งหมดตอนจบ บันทึกเฉพาะข้อที่เลือกไว้
  const finishNow = useCallback(() => {
    if (isMock) {
      questions.forEach((q, i) => {
        const sel = selectedByIdx[i]
        if (sel !== undefined && sel !== null) {
          recordAnswer(q.id, sel === q.correctAnswer, hintsByIdx[i] ?? 0)
        }
      })
    }
    setFinished(true)
  }, [isMock, questions, selectedByIdx, hintsByIdx, recordAnswer])

  const summary: SessionSummary = useMemo(() => {
    const correctCount = answers.filter((a) => a?.isCorrect).length
    return {
      total,
      answeredCount,
      correctCount,
      percent: total > 0 ? Math.round((correctCount / total) * 100) : 0,
      answers,
      questions,
    }
  }, [answers, answeredCount, total, questions])

  return {
    isMock,
    idx,
    total,
    current,
    selected,
    hintsShown,
    revealed,
    isFirst,
    isLast,
    answers,
    answeredCount,
    finished,
    summary,
    select,
    showHint,
    submit,
    next,
    prev,
    goTo,
    finishNow,
  }
}
