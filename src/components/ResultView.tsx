import { Link } from 'react-router-dom'
import type { SessionSummary } from '../hooks/useSession'
import { getBand } from '../utils/messages'
import { Stars } from './primitives'

function topicBreakdown(summary: SessionSummary) {
  const map = new Map<string, { total: number; correct: number }>()
  summary.questions.forEach((q, i) => {
    const e = map.get(q.topic) ?? { total: 0, correct: 0 }
    e.total++
    if (summary.answers[i]?.isCorrect) e.correct++
    map.set(q.topic, e)
  })
  return Array.from(map.entries())
    .map(([topic, v]) => ({ topic, ...v, pct: Math.round((v.correct / v.total) * 100) }))
    .sort((a, b) => a.pct - b.pct)
}

export function ResultView({
  summary,
  title,
  hasMistakes,
  onReviewMistakes,
  onRestart,
}: {
  summary: SessionSummary
  title: string
  hasMistakes: boolean
  onReviewMistakes: () => void
  onRestart: () => void
}) {
  const band = getBand(summary.percent)
  const topics = topicBreakdown(summary)
  const totalStars = summary.answers.reduce((s, a) => s + (a?.stars ?? 0), 0)

  return (
    <div className="container section fade-up">
      <div className="page-head" style={{ paddingTop: 20 }}>
        <span className="eyebrow" style={{ color: 'var(--accent)' }}>
          สรุปผล · {title}
        </span>
        <h1 className="page-title">
          {band.emoji} {band.label}
        </h1>
      </div>

      <div className="card card-pad">
        <div className="row gap-20 row-wrap center">
          <div className="score-ring" style={{ ['--p' as string]: summary.percent }}>
            <div className="inner">
              <div className="big">{summary.percent}%</div>
              <div className="dim mono" style={{ fontSize: 12 }}>
                คะแนน
              </div>
            </div>
          </div>
          <div className="stack gap-8" style={{ flex: 1, minWidth: 200 }}>
            <div className="row spread">
              <span className="dim">ตอบถูก</span>
              <strong className="mono">
                {summary.correctCount} / {summary.total} ข้อ
              </strong>
            </div>
            <div className="row spread">
              <span className="dim">ตอบแล้ว</span>
              <strong className="mono">
                {summary.answeredCount} / {summary.total} ข้อ
              </strong>
            </div>
            <div className="row spread">
              <span className="dim">ดาวรวม</span>
              <span>
                <Stars value={Math.min(3, Math.round(totalStars / Math.max(1, summary.total)))} /> ({totalStars})
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="section">
        <span className="plabel dim">วิเคราะห์รายหัวข้อ (เรียงจากอ่อนสุด)</span>
        <div className="stack gap-10 mt-8">
          {topics.map((t) => (
            <div key={t.topic} className="stack gap-8">
              <div className="row spread">
                <span>{t.topic}</span>
                <span className="mono dim">
                  {t.correct}/{t.total} · {t.pct}%
                </span>
              </div>
              <div className="pbar accent">
                <span
                  style={{
                    width: `${t.pct}%`,
                    background: t.pct >= 70 ? 'var(--good)' : t.pct >= 50 ? 'var(--warn)' : 'var(--bad)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="row gap-12 row-wrap">
        {hasMistakes && (
          <button className="btn btn-primary" onClick={onReviewMistakes}>
            🔁 ฝึกข้อผิดอีกครั้ง
          </button>
        )}
        <button className="btn" onClick={onRestart}>
          ทำชุดนี้ใหม่
        </button>
        <Link className="btn btn-ghost" to="/">
          กลับหน้าแรก
        </Link>
      </div>
    </div>
  )
}
