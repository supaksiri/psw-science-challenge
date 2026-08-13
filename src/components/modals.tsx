import { useState } from 'react'
import { useProgress } from '../hooks/useProgress'

export function ConfirmDialog({
  title,
  message,
  confirmLabel = 'ยืนยัน',
  cancelLabel = 'ยกเลิก',
  danger,
  onConfirm,
  onCancel,
}: {
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <div className="overlay" onClick={onCancel} role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        <p className="dim" style={{ lineHeight: 1.6 }}>
          {message}
        </p>
        <div className="row gap-10 mt-24">
          <button className="btn btn-ghost" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            className="btn btn-primary"
            style={danger ? { background: 'var(--bad)', borderColor: 'var(--bad)', color: '#2a0810' } : undefined}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export function WelcomeModal() {
  const { data, completeWelcome } = useProgress()
  const [name, setName] = useState('')
  if (data.welcomed) return null

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="ยินดีต้อนรับ">
      <div className="modal">
        <div style={{ fontSize: 34 }}>🔬</div>
        <h2>ยินดีต้อนรับสู่ PSW Science Challenge</h2>
        <p className="dim" style={{ lineHeight: 1.6 }}>
          คลังโจทย์วิทยาศาสตร์ระดับแข่งขัน 120 ข้อ ครอบคลุมเคมี ฟิสิกส์ ชีววิทยา และดาราศาสตร์
          พร้อมระบบคำใบ้ คำอธิบายละเอียด และการติดตามความเชี่ยวชาญรายข้อ
        </p>
        <div className="stack gap-8 mt-16">
          <label className="plabel" htmlFor="nick">
            ตั้งชื่อเล่น (ไม่บังคับ)
          </label>
          <input
            id="nick"
            className="input"
            placeholder="เช่น น้องเคมี"
            value={name}
            maxLength={20}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && completeWelcome(name)}
          />
        </div>
        <button className="btn btn-primary btn-block btn-lg mt-16" onClick={() => completeWelcome(name)}>
          เริ่มฝึกกันเลย →
        </button>
      </div>
    </div>
  )
}
