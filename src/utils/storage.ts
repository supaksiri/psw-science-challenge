import type { ProgressData, QuestionProgress } from '../types'

const STORAGE_KEY = 'psw-science-challenge:v1'
const CURRENT_VERSION = 1

export function createDefaultProgress(): ProgressData {
  return {
    version: CURRENT_VERSION,
    nickname: '',
    welcomed: false,
    questions: {},
    streak: { count: 0, lastActiveDate: '' },
    lastActivity: '',
  }
}

export function createDefaultQuestionProgress(): QuestionProgress {
  return {
    attempts: 0,
    lastCorrect: null,
    everCorrect: false,
    everWrong: false,
    hintsUsedLast: 0,
    bestStars: 0,
    mastery: 'new',
    bookmarked: false,
  }
}

// รวม default เข้ากับข้อมูลที่โหลดมา เผื่อ field ขาดจากเวอร์ชันเก่า
function migrate(raw: unknown): ProgressData {
  const base = createDefaultProgress()
  if (!raw || typeof raw !== 'object') return base

  const data = raw as Partial<ProgressData>
  const questions: Record<string, QuestionProgress> = {}

  if (data.questions && typeof data.questions === 'object') {
    for (const [id, qp] of Object.entries(data.questions)) {
      questions[id] = { ...createDefaultQuestionProgress(), ...(qp as QuestionProgress) }
    }
  }

  return {
    version: CURRENT_VERSION,
    nickname: typeof data.nickname === 'string' ? data.nickname : base.nickname,
    welcomed: typeof data.welcomed === 'boolean' ? data.welcomed : base.welcomed,
    questions,
    streak:
      data.streak && typeof data.streak === 'object'
        ? { count: data.streak.count ?? 0, lastActiveDate: data.streak.lastActiveDate ?? '' }
        : base.streak,
    lastActivity: typeof data.lastActivity === 'string' ? data.lastActivity : base.lastActivity,
  }
}

export function loadProgress(): ProgressData {
  if (typeof localStorage === 'undefined') return createDefaultProgress()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultProgress()
    return migrate(JSON.parse(raw))
  } catch {
    return createDefaultProgress()
  }
}

export function saveProgress(data: ProgressData): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // เต็มหรือถูกปิดใช้งาน — เงียบไว้ไม่ให้แอปพัง
  }
}

export function clearProgress(): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
