import { Link } from 'react-router-dom'
import { useProgress, selectReviewIds } from '../hooks/useProgress'
import { getQuestionById } from '../data'
import { SUBJECT_META } from '../types'

export function ReviewMistakesPage() {
  const { data } = useProgress()
  const ids = selectReviewIds(data)
  const questions = ids.map((id) => getQuestionById(id)).filter((q): q is NonNullable<typeof q> => Boolean(q))

  return (
    <div className="container">
      <section className="page-head fade-up">
        <span className="eyebrow" style={{ color: 'var(--bad)' }}>
          ทบทวนข้อผิด
        </span>
        <h1 className="page-title">เปลี่ยนข้อผิดให้เป็นข้อเชี่ยวชาญ</h1>
        <p className="page-sub">
          รวมข้อที่คุณเคยตอบผิดหรือยังต้องทบทวน ตอบถูกโดยไม่เปิดคำใบ้เพื่อเลื่อนสถานะเป็น "เชี่ยวชาญ"
        </p>
      </section>

      {questions.length === 0 ? (
        <section className="section">
          <div className="card card-pad center" style={{ textAlign: 'center', padding: 48 }}>
            <div style={{ fontSize: 40 }}>🎯</div>
            <h2 className="mt-16" style={{ fontFamily: 'var(--font-display)' }}>
              ยังไม่มีข้อที่ต้องทบทวน
            </h2>
            <p className="dim mt-8">เมื่อตอบผิดข้อไหน ข้อนั้นจะมารวมที่นี่ให้ฝึกซ้ำ</p>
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
                มีข้อที่ต้องทบทวน <strong className="mono">{questions.length}</strong> ข้อ
              </span>
              <Link to="/session?mode=incorrect" className="btn btn-primary">
                เริ่มทบทวน →
              </Link>
            </div>
          </div>
          <div className="stack gap-8 mt-16">
            {questions.slice(0, 20).map((q) => (
              <div key={q.id} className="card" style={{ padding: '13px 16px' }}>
                <div className="row gap-10 center">
                  <span>{SUBJECT_META[q.subject].icon}</span>
                  <span className="chip chip-mono">{q.topic}</span>
                  <span className="dim" style={{ fontSize: 14, flex: 1 }}>
                    {q.question.length > 60 ? q.question.slice(0, 60) + '…' : q.question}
                  </span>
                </div>
              </div>
            ))}
            {questions.length > 20 && <p className="faint mono">และอีก {questions.length - 20} ข้อ…</p>}
          </div>
        </section>
      )}
    </div>
  )
}
