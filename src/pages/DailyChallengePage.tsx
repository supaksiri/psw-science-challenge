import { Link } from 'react-router-dom'
import { useProgress } from '../hooks/useProgress'
import { getDailyQuestions, todayKey } from '../utils/daily'

export function DailyChallengePage() {
  const { data } = useProgress()
  const today = todayKey()
  const questions = getDailyQuestions(today)
  const doneToday = data.streak.lastActiveDate === today

  return (
    <div className="container">
      <section className="page-head fade-up">
        <span className="eyebrow" style={{ color: 'var(--accent)' }}>
          โจทย์ประจำวัน · {today}
        </span>
        <h1 className="page-title">ท้าทายวันละ 10 ข้อ</h1>
        <p className="page-sub">
          ชุดโจทย์คละวิชาที่สุ่มใหม่ทุกวันแบบเดียวกันทั้งระบบ ทำต่อเนื่องเพื่อสะสมสตรีคการฝึก
        </p>
      </section>

      <section className="section">
        <div className="card card-pad">
          <div className="row spread center row-wrap gap-16">
            <div className="stack gap-8">
              <span className="chip" style={{ color: 'var(--warn)' }}>
                🔥 สตรีกปัจจุบัน {data.streak.count} วัน
              </span>
              <span className="dim" style={{ fontSize: 14 }}>
                {doneToday ? 'วันนี้ฝึกแล้ว ทำซ้ำได้ไม่จำกัด' : 'ยังไม่ได้ฝึกวันนี้ เริ่มเลยเพื่อรักษาสตรีก'}
              </span>
            </div>
            <div className="score-ring" style={{ ['--p' as string]: doneToday ? 100 : 0, width: 90, height: 90 }}>
              <div className="inner">
                <div style={{ fontSize: 22 }}>{doneToday ? '✓' : '10'}</div>
              </div>
            </div>
          </div>
          <Link to="/session?mode=daily&sq=0" className="btn btn-primary btn-lg btn-block mt-24">
            {doneToday ? 'ทำโจทย์วันนี้อีกครั้ง' : 'เริ่มโจทย์ประจำวัน →'}
          </Link>
        </div>
      </section>

      <section className="section">
        <span className="plabel dim">ตัวอย่างหัวข้อวันนี้</span>
        <div className="row row-wrap gap-8 mt-8">
          {Array.from(new Set(questions.map((q) => q.topic)))
            .slice(0, 8)
            .map((t) => (
              <span key={t} className="chip chip-mono">
                {t}
              </span>
            ))}
        </div>
      </section>
    </div>
  )
}
