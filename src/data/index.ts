import type { Question, Subject } from '../types'
import { chemistry } from './chemistry'
import { physics } from './physics'
import { biology } from './biology'
import { astronomy } from './astronomy'

export const allQuestions: Question[] = [
  ...chemistry,
  ...physics,
  ...biology,
  ...astronomy,
]

const bySubject: Record<Subject, Question[]> = {
  chemistry,
  physics,
  biology,
  astronomy,
}

export function getQuestionsBySubject(subject: Subject): Question[] {
  return bySubject[subject]
}

export function getQuestionById(id: string): Question | undefined {
  return allQuestions.find((q) => q.id === id)
}

export function getAllTopics(subject?: Subject): string[] {
  const pool = subject ? bySubject[subject] : allQuestions
  const set = new Set<string>()
  pool.forEach((q) => set.add(q.topic))
  return Array.from(set).sort()
}

export interface ValidationIssue {
  questionId: string
  problem: string
}

export interface ValidationReport {
  ok: boolean
  total: number
  perSubject: Record<Subject, number>
  issues: ValidationIssue[]
}

// ตรวจสอบความสมบูรณ์ของคลังข้อสอบทั้งหมด ใช้ได้ทั้งตอน dev และเป็น unit check
export function validateQuestionBank(): ValidationReport {
  const issues: ValidationIssue[] = []
  const ids = new Set<string>()
  const numberSeen: Record<string, Set<number>> = {}

  for (const q of allQuestions) {
    const tag = q.id || '(no-id)'

    if (!q.id) issues.push({ questionId: tag, problem: 'ไม่มี id' })
    if (ids.has(q.id)) issues.push({ questionId: tag, problem: 'id ซ้ำ' })
    ids.add(q.id)

    if (!numberSeen[q.subject]) numberSeen[q.subject] = new Set()
    if (numberSeen[q.subject].has(q.number)) {
      issues.push({ questionId: tag, problem: `number ${q.number} ซ้ำในวิชา ${q.subject}` })
    }
    numberSeen[q.subject].add(q.number)

    if (!q.question || q.question.trim().length === 0) {
      issues.push({ questionId: tag, problem: 'โจทย์ว่าง' })
    }
    if (!Array.isArray(q.choices) || q.choices.length !== 4) {
      issues.push({ questionId: tag, problem: 'ตัวเลือกต้องมี 4 ข้อพอดี' })
    } else {
      const choiceIds = q.choices.map((c) => c.id).sort().join('')
      if (choiceIds !== 'ABCD') {
        issues.push({ questionId: tag, problem: 'id ตัวเลือกต้องเป็น A B C D' })
      }
      q.choices.forEach((c) => {
        if (!c.text || c.text.trim().length === 0) {
          issues.push({ questionId: tag, problem: `ตัวเลือก ${c.id} ว่าง` })
        }
      })
    }

    if (!['A', 'B', 'C', 'D'].includes(q.correctAnswer)) {
      issues.push({ questionId: tag, problem: 'correctAnswer ไม่ถูกต้อง' })
    } else if (Array.isArray(q.choices) && !q.choices.some((c) => c.id === q.correctAnswer)) {
      issues.push({ questionId: tag, problem: 'correctAnswer ไม่ตรงกับตัวเลือกใด' })
    }

    if (!q.hint1 || q.hint1.trim().length === 0) {
      issues.push({ questionId: tag, problem: 'ไม่มี hint1' })
    }
    if (!q.hint2 || q.hint2.trim().length === 0) {
      issues.push({ questionId: tag, problem: 'ไม่มี hint2' })
    }
    if (!q.explanation || q.explanation.trim().length === 0) {
      issues.push({ questionId: tag, problem: 'ไม่มีคำอธิบาย' })
    }

    const ce = q.choiceExplanations
    if (!ce || !ce.A || !ce.B || !ce.C || !ce.D) {
      issues.push({ questionId: tag, problem: 'choiceExplanations ไม่ครบ A–D' })
    }
  }

  const perSubject: Record<Subject, number> = {
    chemistry: chemistry.length,
    physics: physics.length,
    biology: biology.length,
    astronomy: astronomy.length,
  }

  if (allQuestions.length !== 120) {
    issues.push({ questionId: '(bank)', problem: `จำนวนข้อรวมควรเป็น 120 แต่พบ ${allQuestions.length}` })
  }
  ;(Object.keys(perSubject) as Subject[]).forEach((s) => {
    if (perSubject[s] !== 30) {
      issues.push({ questionId: '(bank)', problem: `วิชา ${s} ควรมี 30 ข้อ แต่พบ ${perSubject[s]}` })
    }
  })

  return {
    ok: issues.length === 0,
    total: allQuestions.length,
    perSubject,
    issues,
  }
}
