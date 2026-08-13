import { Link } from 'react-router-dom'
import { useProgress, selectBookmarkedIds } from '../hooks/useProgress'
import { getQuestionById } from '../data'
import { SUBJECT_META } from '../types'
import { MasteryBadge } from '../components/primitives'

export function BookmarksPage() {
  const { data, toggleBookmark } = useProgress()
  const ids = selectBookmarkedIds(data)
  const questions = ids.map((id) => getQuestionById(id)).filter((q): q is NonNullable<typeof q> => Boolean(q))

  return (
    <div className="container">
      <section className="page-head fade-up">
        <span className="eyebrow" style={{ color: 'var(--accent)' }}>
          บุ๊กมาร์ก
        </span>
        <h1 className="page-title">ข้อที่คุณบันทึกไว้</h1>
        <p className="page-sub">รวมข้อที่น่าสนใจหรืออยากกลับมาทบทวน กดไอคอนบุ๊กมาร์กระหว่างทำโจทย์เพื่อเพิ่มเข้ามา</p>
      </section>

      {questions.length === 0 ? (
        <section className="section">
          <div className="card card-pad center" style={{ textAlign: 'center', padding: 48 }}>
            <div style={{ fontSize: 40 }}>🔖</div>
            <h2 className="mt-16" style={{ fontFamily: 'var(--font-display)' }}>
              ยังไม่มีบุ๊กมาร์ก
            </h2>
            <p className="dim mt-8">ระหว่างทำโจทย์ กดปุ่ม "บุ๊กมาร์ก" เพื่อบันทึกข้อที่ต้องการ</p>
            <Link to="/practice" className="btn btn-primary mt-24">
              ไปฝึกทำโจทย์
            </Link>
          </div>
        </section>
      ) : (
        <section className="section">
          <div className="card card-pad">
            <div className="row spread center">
              <span>
                บันทึกไว้ <strong className="mono">{questions.length}</strong> ข้อ
              </span>
              <Link to="/session?mode=bookmarks" className="btn btn-primary">
                ฝึกจากบุ๊กมาร์ก →
              </Link>
            </div>
          </div>
          <div className="stack gap-10 mt-16">
            {questions.map((q) => {
              const p = data.questions[q.id]
              return (
                <div key={q.id} className="card card-pad">
                  <div className="row spread center row-wrap gap-10">
                    <div className="row gap-10 center" style={{ flex: 1, minWidth: 0 }}>
                      <span>{SUBJECT_META[q.subject].icon}</span>
                      <span className="chip chip-mono">{q.topic}</span>
                      {p && <MasteryBadge state={p.mastery} />}
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={() => toggleBookmark(q.id)}>
                      ✕ เอาออก
                    </button>
                  </div>
                  <p className="mt-8" style={{ lineHeight: 1.5 }}>
                    {q.question}
                  </p>
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
