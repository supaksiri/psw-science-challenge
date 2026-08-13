// ===== Core question model =====
export type Subject = 'chemistry' | 'physics' | 'biology' | 'astronomy'
export type ChoiceId = 'A' | 'B' | 'C' | 'D'
export type Difficulty = 'hard' | 'very-hard'

export interface Choice {
  id: ChoiceId
  text: string
}

export interface Question {
  id: string
  number: number
  subject: Subject
  topic: string
  difficulty: Difficulty
  question: string
  choices: Choice[]
  correctAnswer: ChoiceId
  hint1: string
  hint2: string
  explanation: string
  choiceExplanations: Record<ChoiceId, string>
}

// ===== Progress / persistence model =====
export type MasteryState = 'new' | 'learning' | 'mastered' | 'review'

export interface QuestionProgress {
  attempts: number
  lastCorrect: boolean | null
  everCorrect: boolean
  everWrong: boolean
  hintsUsedLast: number
  bestStars: number
  mastery: MasteryState
  bookmarked: boolean
}

export interface StreakData {
  count: number
  lastActiveDate: string // 'YYYY-MM-DD'
}

export interface ProgressData {
  version: number
  nickname: string
  welcomed: boolean
  questions: Record<string, QuestionProgress>
  streak: StreakData
  lastActivity: string // ISO datetime
}

// ===== Practice session model =====
export type PracticeMode =
  | 'subject'
  | 'mixed'
  | 'incorrect'
  | 'new'
  | 'mock'
  | 'daily'
  | 'bookmarks'

export interface SessionConfig {
  mode: PracticeMode
  subject?: Subject
  shuffleQuestions: boolean
  shuffleChoices: boolean
  title: string
}

// answer recorded during an in-progress session
export interface SessionAnswer {
  questionId: string
  selected: ChoiceId | null
  isCorrect: boolean
  hintsUsed: number
  stars: number
}

export const SUBJECTS: Subject[] = ['chemistry', 'physics', 'biology', 'astronomy']

export const SUBJECT_META: Record<
  Subject,
  { label: string; icon: string; accent: string; accentSoft: string; glow: string }
> = {
  chemistry: {
    label: 'เคมี',
    icon: '🧪',
    accent: '#10d9a0',
    accentSoft: 'rgba(16, 217, 160, 0.14)',
    glow: 'rgba(16, 217, 160, 0.45)',
  },
  physics: {
    label: 'ฟิสิกส์',
    icon: '⚛️',
    accent: '#4d8dff',
    accentSoft: 'rgba(77, 141, 255, 0.14)',
    glow: 'rgba(77, 141, 255, 0.45)',
  },
  biology: {
    label: 'ชีววิทยา',
    icon: '🧬',
    accent: '#ff5da2',
    accentSoft: 'rgba(255, 93, 162, 0.14)',
    glow: 'rgba(255, 93, 162, 0.45)',
  },
  astronomy: {
    label: 'ดาราศาสตร์',
    icon: '🔭',
    accent: '#b98bff',
    accentSoft: 'rgba(185, 139, 255, 0.14)',
    glow: 'rgba(185, 139, 255, 0.45)',
  },
}
