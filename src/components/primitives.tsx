import type { MasteryState } from '../types'
import { MASTERY_META } from '../utils/mastery'

export function Stars({ value, max = 3 }: { value: number; max?: number }) {
  return (
    <span className="stars" aria-label={`${value} จาก ${max} ดาว`}>
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} className={i < value ? '' : 'off'}>
          ★
        </span>
      ))}
    </span>
  )
}

export function ProgressBar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0
  return (
    <div className="pbar accent" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <span style={{ width: `${pct}%` }} />
    </div>
  )
}

export function MasteryBadge({ state }: { state: MasteryState }) {
  const m = MASTERY_META[state]
  return (
    <span className="chip" style={{ color: m.color }}>
      <span className="mastery-dot" style={{ background: m.color }} /> {m.label}
    </span>
  )
}

export function StatCard({ value, label, accent }: { value: string | number; label: string; accent?: string }) {
  return (
    <div className="stat-card">
      <div className="sv" style={accent ? { color: accent } : undefined}>
        {value}
      </div>
      <div className="sl">{label}</div>
    </div>
  )
}

export function DifficultyTag({ difficulty }: { difficulty: 'hard' | 'very-hard' }) {
  return <span className="tag-diff">{difficulty === 'very-hard' ? 'ยากมาก' : 'ยาก'}</span>
}
