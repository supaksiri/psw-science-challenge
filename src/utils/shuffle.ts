import type { Question } from '../types'

// mulberry32 — PRNG แบบมี seed ให้ผลซ้ำเดิมได้ (ใช้กับ Daily Challenge)
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// แปลงสตริงเป็นเลข seed (เช่นวันที่ 'YYYY-MM-DD')
export function hashSeed(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

// Fisher–Yates — คืน array ใหม่ ไม่แก้ของเดิม รับ rng ได้เพื่อผลที่ทำซ้ำได้
export function shuffle<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = items.slice()
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

// สลับตัวเลือกโดยสลับ "อ็อบเจกต์ choice" ไม่ใช่ index
// correctAnswer อ้างด้วย choice.id จึงยังถูกต้องเสมอหลังสลับ
export function shuffleChoices(question: Question, rng: () => number = Math.random): Question {
  return {
    ...question,
    choices: shuffle(question.choices, rng),
  }
}
