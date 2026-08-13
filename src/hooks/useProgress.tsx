import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { ChoiceId, ProgressData, QuestionProgress } from '../types'
import {
  clearProgress,
  createDefaultProgress,
  createDefaultQuestionProgress,
  loadProgress,
  saveProgress,
} from '../utils/storage'
import { applyAnswer } from '../utils/mastery'
import { todayKey, updateStreak } from '../utils/daily'

interface ProgressContextValue {
  data: ProgressData
  recordAnswer: (questionId: string, isCorrect: boolean, hintsUsed: number) => void
  toggleBookmark: (questionId: string) => void
  completeWelcome: (nickname: string) => void
  setNickname: (nickname: string) => void
  resetAll: () => void
  importData: (data: ProgressData) => void
  getQuestionProgress: (questionId: string) => QuestionProgress
}

const ProgressContext = createContext<ProgressContextValue | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ProgressData>(() => loadProgress())

  useEffect(() => {
    saveProgress(data)
  }, [data])

  const recordAnswer = useCallback(
    (questionId: string, isCorrect: boolean, hintsUsed: number) => {
      setData((prev) => {
        const prevQ = prev.questions[questionId] ?? createDefaultQuestionProgress()
        const nextQ = applyAnswer(prevQ, isCorrect, hintsUsed)
        return {
          ...prev,
          questions: { ...prev.questions, [questionId]: nextQ },
          streak: updateStreak(prev.streak, todayKey()),
          lastActivity: new Date().toISOString(),
        }
      })
    },
    [],
  )

  const toggleBookmark = useCallback((questionId: string) => {
    setData((prev) => {
      const prevQ = prev.questions[questionId] ?? createDefaultQuestionProgress()
      return {
        ...prev,
        questions: {
          ...prev.questions,
          [questionId]: { ...prevQ, bookmarked: !prevQ.bookmarked },
        },
      }
    })
  }, [])

  const completeWelcome = useCallback((nickname: string) => {
    setData((prev) => ({ ...prev, nickname: nickname.trim(), welcomed: true }))
  }, [])

  const setNickname = useCallback((nickname: string) => {
    setData((prev) => ({ ...prev, nickname: nickname.trim() }))
  }, [])

  const resetAll = useCallback(() => {
    clearProgress()
    setData(createDefaultProgress())
  }, [])

  const importData = useCallback((incoming: ProgressData) => {
    setData(incoming)
  }, [])

  const getQuestionProgress = useCallback(
    (questionId: string): QuestionProgress =>
      data.questions[questionId] ?? createDefaultQuestionProgress(),
    [data.questions],
  )

  const value = useMemo(
    () => ({
      data,
      recordAnswer,
      toggleBookmark,
      completeWelcome,
      setNickname,
      resetAll,
      importData,
      getQuestionProgress,
    }),
    [data, recordAnswer, toggleBookmark, completeWelcome, setNickname, resetAll, importData, getQuestionProgress],
  )

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress ต้องอยู่ภายใน ProgressProvider')
  return ctx
}

// ตัวช่วยเลือกไอดีข้อที่ผู้ใช้บุ๊กมาร์ก/ตอบผิด/ยังไม่ทำ — ใช้จัดชุดฝึก
export function selectBookmarkedIds(data: ProgressData): string[] {
  return Object.entries(data.questions)
    .filter(([, p]) => p.bookmarked)
    .map(([id]) => id)
}

export function selectReviewIds(data: ProgressData): string[] {
  return Object.entries(data.questions)
    .filter(([, p]) => p.mastery === 'review' || p.lastCorrect === false)
    .map(([id]) => id)
}

export function isAnswerCorrect(correctAnswer: ChoiceId, selected: ChoiceId | null): boolean {
  return selected === correctAnswer
}
