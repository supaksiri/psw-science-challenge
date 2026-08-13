import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import type { Subject } from '../types'
import { SUBJECTS, SUBJECT_META } from '../types'
import { computeStats } from '../utils/stats'
import { useProgress } from '../hooks/useProgress'

export function PracticeSetupPage() {
  const nav = useNavigate()
  const { data } = useProgress()
  const [subject, setSubject] = useState<Subject | 'mixed'>('mixed')
  const [shuffleQ, setShuffleQ] = useState(true)
  const [shuffleC, setShuffleC] = useState(true)

  const start = () => {
    const sq = shuffleQ ? '1' : '0'
    const sc = shuffleC ? '1' : '0'
    if (subject === 'mixed') nav(`/session?mode=mixed&sq=${sq}&sc=${sc}`)
    else nav(`/session?mode=subject&subject=${subject}&sq=${sq}&sc=${sc}`)
  }

  return (
    <div className="container">
      <section className="page-head fade-up">
        <span className="eyebrow" style={{ color: 'var(--accent)' }}>
          ตั้งค่าการฝึก
        </span>
        <h1 className="page-title">เลือกชุดโจทย์ของคุณ</h1>
        <p className="page-sub">เลือกวิชา ปรับการสลับข้อและตัวเลือก แล้วเริ่มฝึกได้ทันที</p>
      </section>

      <section className="section">
        <span className="plabel dim">วิชา</span>
        <div className="grid grid-3 mt-8">
          <button
            className="subject-card"
            style={{
              cursor: 'pointer',
              borderColor: subject === 'mixed' ? 'var(--accent)' : undefined,
            }}
            onClick={() => setSubject('mixed')}
          >
            <span className="sc-icon">🎲</span>
            <div className="sc-title">คละทุกวิชา</div>
            <div className="sc-meta">120 ข้อ</div>
          </button>
          {SUBJECTS.map((sub) => {
            const meta = SUBJECT_META[sub]
            const st = computeStats(data, sub)
            const active = subject === sub
            return (
              <button
                key={sub}
                className="subject-card"
                style={{
                  cursor: 'pointer',
                  ['--accent' as string]: meta.accent,
                  borderColor: active ? meta.accent : undefined,
                }}
                onClick={() => setSubject(sub)}
              >
                <span className="sc-icon">{meta.icon}</span>
                <div className="sc-title">{meta.label}</div>
                <div className="sc-meta">
                  {st.answered}/{st.total} ข้อ
                </div>
              </button>
            )
          })}
        </div>
      </section>

      <section className="section">
        <span className="plabel dim">ตัวเลือกการสลับ</span>
        <div className="card card-pad mt-8 stack gap-16">
          <label className="row spread center" style={{ cursor: 'pointer' }}>
            <span>
              สลับลำดับข้อ
              <div className="dim" style={{ fontSize: 13 }}>
                คละลำดับคำถามในแต่ละครั้ง
              </div>
            </span>
            <input type="checkbox" checked={shuffleQ} onChange={(e) => setShuffleQ(e.target.checked)} />
          </label>
          <div className="divider" />
          <label className="row spread center" style={{ cursor: 'pointer' }}>
            <span>
              สลับลำดับตัวเลือก
              <div className="dim" style={{ fontSize: 13 }}>
                สลับ ก–ง เพื่อป้องกันการจำตำแหน่ง
              </div>
            </span>
            <input type="checkbox" checked={shuffleC} onChange={(e) => setShuffleC(e.target.checked)} />
          </label>
        </div>
        <button className="btn btn-primary btn-lg btn-block mt-24" onClick={start}>
          เริ่มฝึก →
        </button>
      </section>

      <section className="section">
        <span className="plabel dim">โหมดเฉพาะทาง</span>
        <div className="grid grid-4 mt-8">
          <Link to="/session?mode=new" className="btn btn-ghost">
            ⚪ ข้อที่ยังไม่ทำ
          </Link>
          <Link to="/review" className="btn btn-ghost">
            🔴 ทบทวนข้อผิด
          </Link>
          <Link to="/bookmarks" className="btn btn-ghost">
            🔖 บุ๊กมาร์ก
          </Link>
          <Link to="/session?mode=mock&count=40" className="btn btn-ghost">
            📝 สอบเสมือน
          </Link>
        </div>
      </section>
    </div>
  )
}
