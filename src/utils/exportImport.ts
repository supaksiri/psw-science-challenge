import type { ProgressData } from '../types'
import { allQuestions } from '../data'
import { createDefaultProgress, createDefaultQuestionProgress } from './storage'

function triggerDownload(content: string, filename: string, mime: string): void {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function exportProgressJSON(data: ProgressData): void {
  const stamp = new Date().toISOString().slice(0, 10)
  triggerDownload(JSON.stringify(data, null, 2), `psw-progress-${stamp}.json`, 'application/json')
}

export function exportProgressCSV(data: ProgressData): void {
  const header = [
    'question_id',
    'subject',
    'number',
    'topic',
    'attempts',
    'ever_correct',
    'ever_wrong',
    'best_stars',
    'mastery',
    'bookmarked',
  ]
  const rows = [header.join(',')]

  for (const q of allQuestions) {
    const p = data.questions[q.id] ?? createDefaultQuestionProgress()
    rows.push(
      [
        q.id,
        q.subject,
        String(q.number),
        `"${q.topic.replace(/"/g, '""')}"`,
        String(p.attempts),
        String(p.everCorrect),
        String(p.everWrong),
        String(p.bestStars),
        p.mastery,
        String(p.bookmarked),
      ].join(','),
    )
  }

  const stamp = new Date().toISOString().slice(0, 10)
  triggerDownload('\uFEFF' + rows.join('\n'), `psw-progress-${stamp}.csv`, 'text/csv;charset=utf-8')
}

export interface ImportResult {
  ok: boolean
  data?: ProgressData
  error?: string
}

// นำเข้าไฟล์ JSON ที่เคย export ไว้ ตรวจโครงสร้างคร่าว ๆ ก่อนรับ
export function importProgressJSON(text: string): ImportResult {
  try {
    const parsed = JSON.parse(text) as Partial<ProgressData>
    if (!parsed || typeof parsed !== 'object' || typeof parsed.questions !== 'object') {
      return { ok: false, error: 'ไฟล์ไม่ถูกต้อง: ไม่พบข้อมูลความคืบหน้า' }
    }
    const merged: ProgressData = {
      ...createDefaultProgress(),
      ...parsed,
      questions: {},
    } as ProgressData

    for (const [id, qp] of Object.entries(parsed.questions ?? {})) {
      merged.questions[id] = { ...createDefaultQuestionProgress(), ...(qp as object) }
    }
    return { ok: true, data: merged }
  } catch {
    return { ok: false, error: 'อ่านไฟล์ไม่สำเร็จ: รูปแบบ JSON ไม่ถูกต้อง' }
  }
}
