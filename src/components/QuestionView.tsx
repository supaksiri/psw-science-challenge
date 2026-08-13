import type { ChoiceId, Question } from '../types'
import { DifficultyTag, Stars } from './primitives'
import { computeStars } from '../utils/mastery'

interface Props {
  question: Question
  selected: ChoiceId | null
  revealed: boolean // เปิดเฉลยแล้วหรือยัง (โหมดฝึก)
  hintsShown: number // 0,1,2
  bookmarked: boolean
  onSelect: (id: ChoiceId) => void
  onToggleBookmark: () => void
}

export function QuestionView({
  question,
  selected,
  revealed,
  hintsShown,
  bookmarked,
  onSelect,
  onToggleBookmark,
}: Props) {
  const correct = question.correctAnswer

  return (
    <div className="stack gap-16">
      <div className="row spread center row-wrap gap-12">
        <div className="row gap-10 center">
          <span className="chip chip-mono">{question.topic}</span>
          <DifficultyTag difficulty={question.difficulty} />
        </div>
        <button
          className="btn btn-ghost btn-sm"
          onClick={onToggleBookmark}
          aria-pressed={bookmarked}
          title={bookmarked ? 'เอาออกจากบุ๊กมาร์ก' : 'บันทึกบุ๊กมาร์ก'}
        >
          {bookmarked ? '🔖 บันทึกแล้ว' : '📑 บุ๊กมาร์ก'}
        </button>
      </div>

      <p className="q-text">{question.question}</p>

      <div className="stack gap-10">
        {question.choices.map((c) => {
          let cls = 'choice'
          if (revealed) {
            if (c.id === correct) cls += ' correct'
            else if (c.id === selected) cls += ' wrong'
          } else if (c.id === selected) {
            cls += ' selected'
          }
          let mark = ''
          if (revealed && c.id === correct) mark = '✓'
          else if (revealed && c.id === selected && c.id !== correct) mark = '✕'

          return (
            <button
              key={c.id}
              className={cls}
              disabled={revealed}
              onClick={() => onSelect(c.id)}
              aria-pressed={selected === c.id}
            >
              <span className="key">{c.id}</span>
              <span className="ctext">{c.text}</span>
              {mark && <span className="mark">{mark}</span>}
            </button>
          )
        })}
      </div>

      {!revealed && hintsShown >= 1 && (
        <div className="panel hint fade-up">
          <span className="plabel">คำใบ้ที่ 1 · แนวคิดหลัก</span>
          {question.hint1}
        </div>
      )}
      {!revealed && hintsShown >= 2 && (
        <div className="panel hint fade-up">
          <span className="plabel">คำใบ้ที่ 2 · วิธีคิด/ตัดตัวเลือก</span>
          {question.hint2}
        </div>
      )}

      {revealed && (
        <div className="stack gap-12 fade-up">
          <div className={`panel ${selected === correct ? 'good' : 'bad'}`}>
            <span className="plabel">
              {selected === correct ? 'ตอบถูก' : selected ? 'ตอบผิด' : 'ยังไม่ได้เลือก'} · เฉลยข้อ {correct}
              {selected === correct && (
                <> · ได้ <Stars value={computeStars(true, hintsShown)} /></>
              )}
            </span>
            {question.explanation}
          </div>
          <div className="panel">
            <span className="plabel">เหตุผลรายตัวเลือก</span>
            {(['A', 'B', 'C', 'D'] as ChoiceId[]).map((id) => (
              <div key={id} className="choice-exp">
                <span className="ck" style={{ color: id === correct ? 'var(--good)' : 'var(--text-faint)' }}>
                  {id}
                </span>
                <span>{question.choiceExplanations[id]}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
