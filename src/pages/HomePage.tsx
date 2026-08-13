import { Link } from 'react-router-dom'
import { SUBJECTS, SUBJECT_META } from '../types'
import { useProgress } from '../hooks/useProgress'
import { computeStats } from '../utils/stats'
import { StatCard } from '../components/primitives'

export function HomePage() {
  const { data } = useProgress()
  const stats = computeStats(data)
  const greeting = data.nickname ? `สวัสดี ${data.nickname} 👋` : 'พร้อมท้าทายวันนี้แล้วหรือยัง'

  return (
    <div className="container">
      <section className="page-head fade-up">
        <span className="eyebrow" style={{ color: 'var(--accent)' }}>
          {greeting}
        </span>
        <h1 className="page-title">
          ฝึกโจทย์วิทยาศาสตร์
          <br />
          ระดับแข่งขัน 120 ข้อ
        </h1>
        <p className="page-sub">
          เคมี ฟิสิกส์ ชีววิทยา ดาราศาสตร์ ครบทุกแนวคิดสำคัญ พร้อมคำใบ้สองระดับ คำอธิบายรายตัวเลือก
          และระบบติดตามความเชี่ยวชาญรายข้อ ฝึกได้ทุกที่ ไม่ต้องล็อกอิน
        </p>
      </section>

      <section className="section">
        <div className="card card-pad">
          <div className="row spread center row-wrap gap-12">
            <div>
              <span className="plabel dim">ความคืบหน้าทั้งหมด</span>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 800 }}>
                {stats.answered}
                <span className="dim" style={{ fontSize: 18 }}>
                  {' '}
                  / {stats.total} ข้อ
                </span>
              </div>
            </div>
            {data.streak.count > 0 && (
              <span className="chip" style={{ color: 'var(--warn)' }}>
                🔥 ต่อเนื่อง {data.streak.count} วัน
              </span>
            )}
          </div>
          <div className="mt-16">
            <div className="pbar accent">
              <span style={{ width: `${(stats.answered / stats.total) * 100}%` }} />
            </div>
          </div>
          <div className="grid grid-4 mt-24">
            <StatCard value={`${stats.accuracy}%`} label="ความแม่นยำ" accent="var(--good)" />
            <StatCard value={stats.mastered} label="เชี่ยวชาญ 🟢" />
            <StatCard value={stats.review} label="ต้องทบทวน 🔴" accent="var(--bad)" />
            <StatCard value={stats.untried} label="ยังไม่ทำ ⚪" />
          </div>
        </div>
      </section>

      <section className="section">
        <span className="plabel dim">เลือกวิชาที่จะฝึก</span>
        <div className="grid grid-4 mt-8">
          {SUBJECTS.map((sub) => {
            const meta = SUBJECT_META[sub]
            const st = computeStats(data, sub)
            return (
              <Link
                key={sub}
                to={`/session?mode=subject&subject=${sub}`}
                className="subject-card"
                style={{ ['--accent' as string]: meta.accent, ['--accent-glow' as string]: meta.glow }}
              >
                <span className="sc-glow" />
                <span className="sc-icon">{meta.icon}</span>
                <div className="sc-title">{meta.label}</div>
                <div className="sc-meta">
                  {st.answered}/{st.total} · แม่นยำ {st.accuracy}%
                </div>
                <div className="mt-16">
                  <div className="pbar accent">
                    <span style={{ width: `${(st.answered / st.total) * 100}%`, background: meta.accent }} />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="section">
        <span className="plabel dim">โหมดฝึกแบบเร็ว</span>
        <div className="grid grid-3 mt-8">
          <Link to="/daily" className="card card-pad" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{ fontSize: 26 }}>📅</div>
            <div className="sc-title" style={{ fontSize: 17, margin: '8px 0 2px' }}>
              โจทย์ประจำวัน
            </div>
            <div className="dim" style={{ fontSize: 13.5 }}>
              10 ข้อคละวิชา เปลี่ยนใหม่ทุกวัน สร้างสตรีคการฝึก
            </div>
          </Link>
          <Link
            to="/session?mode=mock&count=40"
            className="card card-pad"
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div style={{ fontSize: 26 }}>📝</div>
            <div className="sc-title" style={{ fontSize: 17, margin: '8px 0 2px' }}>
              สอบเสมือนจริง
            </div>
            <div className="dim" style={{ fontSize: 13.5 }}>
              40 ข้อ ไม่มีคำใบ้ ไม่เฉลยระหว่างทำ รู้คะแนนเมื่อจบ
            </div>
          </Link>
          <Link to="/session?mode=mixed" className="card card-pad" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{ fontSize: 26 }}>🎲</div>
            <div className="sc-title" style={{ fontSize: 17, margin: '8px 0 2px' }}>
              ท้าทายคละวิชา
            </div>
            <div className="dim" style={{ fontSize: 13.5 }}>
              รวมทุกวิชา 120 ข้อแบบสุ่ม พร้อมคำใบ้และคำอธิบาย
            </div>
          </Link>
        </div>
      </section>
    </div>
  )
}
