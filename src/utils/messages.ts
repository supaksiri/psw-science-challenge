const CORRECT_MESSAGES = [
  'เยี่ยมมาก! 🎉',
  'ถูกต้อง แม่นยำสุด ๆ ✨',
  'สุดยอด! เข้าใจแนวคิดจริง ๆ 💪',
  'ปังมาก ไปต่อเลย 🚀',
  'ถูกเป๊ะ! ความรู้แน่นจริง 🌟',
]

const WRONG_MESSAGES = [
  'ยังไม่ถูก แต่ไม่เป็นไร ลองดูคำอธิบายกัน 💡',
  'พลาดนิดเดียว มาทำความเข้าใจกันต่อ 📘',
  'ไม่เป็นไรนะ ข้อผิดคือโอกาสได้เรียนรู้ 🌱',
  'เกือบแล้ว! อ่านเหตุผลด้านล่างแล้วจะเก็ตเลย 🔍',
  'ลองใหม่ได้เสมอ ค่อย ๆ เก่งขึ้นทีละข้อ 🧭',
]

const PERFECT_MESSAGES = [
  'ทำได้เต็ม! สุดยอดจริง ๆ 🏆',
  'คะแนนเต็ม! เก่งมากเลย 👑',
  'สมบูรณ์แบบ! ภูมิใจในตัวเองได้เลย 🎖️',
]

function pick(list: string[], seed?: number): string {
  const i = seed === undefined ? Math.floor(Math.random() * list.length) : seed % list.length
  return list[i]
}

export function correctMessage(seed?: number): string {
  return pick(CORRECT_MESSAGES, seed)
}

export function wrongMessage(seed?: number): string {
  return pick(WRONG_MESSAGES, seed)
}

export function perfectMessage(seed?: number): string {
  return pick(PERFECT_MESSAGES, seed)
}

// แถบระดับผลคะแนน ใช้ในหน้าสรุปผล
export interface Band {
  min: number
  label: string
  emoji: string
  color: string
}

const BANDS: Band[] = [
  { min: 90, label: 'ยอดเยี่ยม', emoji: '🏆', color: 'var(--good)' },
  { min: 80, label: 'ดีมาก', emoji: '🌟', color: 'var(--good)' },
  { min: 70, label: 'ดี', emoji: '👍', color: 'var(--accent)' },
  { min: 50, label: 'พอใช้', emoji: '📗', color: 'var(--warn)' },
  { min: 0, label: 'ต้องฝึกเพิ่ม', emoji: '🌱', color: 'var(--bad)' },
]

export function getBand(percent: number): Band {
  return BANDS.find((b) => percent >= b.min) ?? BANDS[BANDS.length - 1]
}
