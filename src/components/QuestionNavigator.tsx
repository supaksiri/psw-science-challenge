import type { SessionAnswer } from '../types'

export function QuestionNavigator({
  total,
  current,
  answers,
  reveal,
  onJump,
}: {
  total: number
  current: number
  answers: (SessionAnswer | undefined)[]
  reveal: boolean // โหมดฝึก = true (โชว์ถูก/ผิด), โหมดสอบ = false (โชว์แค่ตอบแล้ว)
  onJump: (index: number) => void
}) {
  return (
    <div className="navigator" role="tablist" aria-label="ตัวนำทางข้อสอบ">
      {Array.from({ length: total }).map((_, i) => {
        const a = answers[i]
        let cls = 'nav-cell'
        if (i === current) cls += ' current'
        if (a) {
          if (!reveal) cls += ' answered'
          else if (a.isCorrect) cls += ' correct'
          else cls += ' wrong'
        }
        return (
          <button
            key={i}
            className={cls}
            onClick={() => onJump(i)}
            aria-label={`ข้อ ${i + 1}${a ? (reveal ? (a.isCorrect ? ' ตอบถูก' : ' ตอบผิด') : ' ตอบแล้ว') : ''}`}
            aria-current={i === current ? 'true' : undefined}
          >
            {i + 1}
          </button>
        )
      })}
    </div>
  )
}
