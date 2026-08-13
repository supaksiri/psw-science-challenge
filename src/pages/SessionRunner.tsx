import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { PracticeMode, Question, Subject } from '../types'
import { allQuestions, getQuestionsBySubject } from '../data'
import { getDailyQuestions, todayKey } from '../utils/daily'
import { hashSeed, seededRandom, shuffle, shuffleChoices } from '../utils/shuffle'
import { useProgress } from '../hooks/useProgress'
import { useSession } from '../hooks/useSession'
import { QuestionView } from '../components/QuestionView'
import { QuestionNavigator } from '../components/QuestionNavigator'
import { ResultView } from '../components/ResultView'
import type { ProgressData } from '../types'

const MODE_TITLES: Record<PracticeMode, string> = {
  subject: 'ฝึกตามวิชา',
  mixed: 'ท้าทายคละวิชา',
  incorrect: 'ทบทวนข้อที่ตอบผิด',
  new: 'ข้อที่ยังไม่เคยทำ',
  mock: 'สอบเสมือนจริง',
  daily: 'โจทย์ประจำวัน',
  bookmarks: 'ข้อที่บุ๊กมาร์ก',
}

const SUBJECT_LABEL: Record<Subject, string> = {
  chemistry: 'เคมี',
  physics: 'ฟิสิกส์',
  biology: 'ชีววิทยา',
  astronomy: 'ดาราศาสตร์',
}

function preparePool(
  mode: PracticeMode,
  subject: Subject | null,
  data: ProgressData,
  shuffleQ: boolean,
  shuffleC: boolean,
  count: number | null,
): Question[] {
  let pool: Question[] = []
  switch (mode) {
    case 'subject':
      pool = subject ? getQuestionsBySubject(subject).slice() : allQuestions.slice()
      break
    case 'mixed':
    case 'mock':
      pool = allQuestions.slice()
      break
    case 'incorrect':
      pool = allQuestions.filter((q) => {
        const p = data.questions[q.id]
        return p && (p.mastery === 'review' || p.lastCorrect === false)
      })
      break
    case 'new':
      pool = allQuestions.filter((q) => {
        const p = data.questions[q.id]
        return !p || p.attempts === 0
      })
      break
    case 'bookmarks':
      pool = allQuestions.filter((q) => data.questions[q.id]?.bookmarked)
      break
    case 'daily':
      pool = getDailyQuestions()
      break
  }

  if (mode === 'daily') {
    // ทำให้คงที่ต่อวัน: สลับตัวเลือกด้วย seed จากวันที่
    const rng = seededRandom(hashSeed('daily-choices:' + todayKey()))
    return pool.map((q) => shuffleChoices(q, rng))
  }

  if (shuffleQ) pool = shuffle(pool)
  if (mode === 'mock' && count && pool.length > count) pool = pool.slice(0, count)
  if (shuffleC) pool = pool.map((q) => shuffleChoices(q))
  return pool
}

function SessionInner({
  questions,
  mode,
  title,
  onReviewMistakes,
  onRestart,
}: {
  questions: Question[]
  mode: PracticeMode
  title: string
  onReviewMistakes: (qs: Question[]) => void
  onRestart: () => void
}) {
  const { getQuestionProgress, toggleBookmark } = useProgress()
  const s = useSession(questions, mode)

  if (s.finished) {
    const mistakes = s.summary.questions.filter((_, i) => !s.summary.answers[i]?.isCorrect)
    return (
      <ResultView
        summary={s.summary}
        title={title}
        hasMistakes={mistakes.length > 0}
        onReviewMistakes={() => onReviewMistakes(mistakes)}
        onRestart={onRestart}
      />
    )
  }

  const current = s.current
  const bookmarked = getQuestionProgress(current.id).bookmarked

  return (
    <div className="container section">
      <div className="row spread center row-wrap gap-12" style={{ paddingTop: 20 }}>
        <div className="stack">
          <span className="eyebrow" style={{ color: 'var(--accent)' }}>
            {title}
          </span>
          <span className="mono dim" style={{ fontSize: 13 }}>
            ข้อ {s.idx + 1} / {s.total} · {SUBJECT_LABEL[current.subject]}
          </span>
        </div>
        <Link to="/" className="btn btn-ghost btn-sm">
          ออก
        </Link>
      </div>

      <div className="mt-16">
        <div className="pbar accent">
          <span style={{ width: `${((s.idx + 1) / s.total) * 100}%` }} />
        </div>
      </div>

      <div className="card card-pad mt-16">
        <QuestionView
          question={current}
          selected={s.selected}
          revealed={s.revealed}
          hintsShown={s.hintsShown}
          bookmarked={bookmarked}
          onSelect={s.select}
          onToggleBookmark={() => toggleBookmark(current.id)}
        />
      </div>

      {/* ปุ่มควบคุม */}
      <div className="row spread row-wrap gap-12 mt-16">
        <div className="row gap-10">
          {!s.isFirst && (
            <button className="btn btn-ghost" onClick={s.prev}>
              ← ก่อนหน้า
            </button>
          )}
        </div>

        <div className="row gap-10">
          {!s.isMock && !s.revealed && s.hintsShown < 2 && (
            <button className="btn btn-ghost" onClick={s.showHint}>
              💡 ขอคำใบ้ ({s.hintsShown + 1}/2)
            </button>
          )}

          {!s.isMock && !s.revealed && (
            <button className="btn btn-primary" onClick={s.submit} disabled={s.selected === null}>
              ตรวจคำตอบ
            </button>
          )}

          {!s.isMock && s.revealed && !s.isLast && (
            <button className="btn btn-primary" onClick={s.next}>
              ถัดไป →
            </button>
          )}
          {!s.isMock && s.revealed && s.isLast && (
            <button className="btn btn-accent" onClick={s.finishNow}>
              ดูสรุปผล
            </button>
          )}

          {s.isMock && !s.isLast && (
            <button className="btn btn-primary" onClick={s.next}>
              ถัดไป →
            </button>
          )}
          {s.isMock && s.isLast && (
            <button className="btn btn-accent" onClick={s.finishNow}>
              ส่งคำตอบ ({s.answeredCount}/{s.total})
            </button>
          )}
        </div>
      </div>

      <div className="section">
        <span className="plabel dim">ตัวนำทางข้อสอบ</span>
        <div className="mt-8">
          <QuestionNavigator
            total={s.total}
            current={s.idx}
            answers={s.answers}
            reveal={!s.isMock}
            onJump={s.goTo}
          />
        </div>
      </div>
    </div>
  )
}

export function SessionRunner() {
  const [params] = useSearchParams()
  const { data } = useProgress()

  const mode = (params.get('mode') as PracticeMode) || 'mixed'
  const subject = (params.get('subject') as Subject) || null
  const shuffleQ = params.get('sq') !== '0'
  const shuffleC = params.get('sc') !== '0'
  const count = params.get('count') ? Number(params.get('count')) : mode === 'mock' ? 40 : null
  const title = mode === 'subject' && subject ? `${MODE_TITLES.subject} · ${SUBJECT_LABEL[subject]}` : MODE_TITLES[mode]

  // เตรียม pool ครั้งเดียวต่อ mount (ไม่ให้หดกลางคันเมื่อ progress เปลี่ยน)
  const initialPool = useMemo(
    () => preparePool(mode, subject, data, shuffleQ, shuffleC, count),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mode, subject, shuffleQ, shuffleC, count],
  )

  const [runKey, setRunKey] = useState(0)
  const [pool, setPool] = useState<Question[]>(initialPool)

  const handleReviewMistakes = (qs: Question[]) => {
    setPool(shuffleC ? qs.map((q) => shuffleChoices(q)) : qs.slice())
    setRunKey((k) => k + 1)
  }
  const handleRestart = () => {
    setPool(preparePool(mode, subject, data, shuffleQ, shuffleC, count))
    setRunKey((k) => k + 1)
  }

  if (pool.length === 0) {
    return (
      <div className="container section">
        <div className="card card-pad center" style={{ textAlign: 'center', padding: 48 }}>
          <div style={{ fontSize: 40 }}>🗂️</div>
          <h2 className="mt-16" style={{ fontFamily: 'var(--font-display)' }}>
            ยังไม่มีข้อในชุดนี้
          </h2>
          <p className="dim mt-8">
            {mode === 'incorrect'
              ? 'ยังไม่มีข้อที่ตอบผิด ลองฝึกทำโจทย์ก่อนนะ'
              : mode === 'bookmarks'
                ? 'ยังไม่ได้บุ๊กมาร์กข้อใด กดไอคอนบุ๊กมาร์กระหว่างทำโจทย์ได้เลย'
                : mode === 'new'
                  ? 'ทำครบทุกข้อแล้ว เยี่ยมมาก!'
                  : 'ไม่พบข้อสอบ'}
          </p>
          <Link to="/practice" className="btn btn-primary mt-24">
            ไปเลือกชุดฝึก
          </Link>
        </div>
      </div>
    )
  }

  return (
    <SessionInner
      key={runKey}
      questions={pool}
      mode={mode}
      title={title}
      onReviewMistakes={handleReviewMistakes}
      onRestart={handleRestart}
    />
  )
}
