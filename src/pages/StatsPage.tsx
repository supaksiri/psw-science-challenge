import { useRef, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts'
import { SUBJECTS, SUBJECT_META } from '../types'
import { useProgress } from '../hooks/useProgress'
import { computeStats, computeTopicStats } from '../utils/stats'
import { exportProgressCSV, exportProgressJSON, importProgressJSON } from '../utils/exportImport'
import { StatCard } from '../components/primitives'
import { ConfirmDialog } from '../components/modals'

export function StatsPage() {
  const { data, resetAll, importData } = useProgress()
  const overall = computeStats(data)
  const fileRef = useRef<HTMLInputElement>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const subjectData = SUBJECTS.map((s) => {
    const st = computeStats(data, s)
    return { name: SUBJECT_META[s].label, accuracy: st.accuracy, color: SUBJECT_META[s].accent, answered: st.answered }
  })

  const weakTopics = computeTopicStats(data)
    .filter((t) => t.answered > 0)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 6)

  const onImportFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const res = importProgressJSON(String(reader.result))
      if (res.ok && res.data) {
        importData(res.data)
        setNotice('นำเข้าความคืบหน้าสำเร็จ ✓')
      } else {
        setNotice(res.error ?? 'นำเข้าไม่สำเร็จ')
      }
      setTimeout(() => setNotice(null), 3000)
    }
    reader.readAsText(file)
  }

  return (
    <div className="container">
      <section className="page-head fade-up">
        <span className="eyebrow" style={{ color: 'var(--accent)' }}>
          สถิติและการวิเคราะห์
        </span>
        <h1 className="page-title">ภาพรวมความก้าวหน้า</h1>
        <p className="page-sub">ติดตามความแม่นยำ ความเชี่ยวชาญ และจุดที่ควรพัฒนา พร้อมสำรองหรือย้ายข้อมูลได้</p>
      </section>

      <section className="section">
        <div className="grid grid-4">
          <StatCard value={`${overall.answered}/${overall.total}`} label="ทำแล้ว" />
          <StatCard value={`${overall.accuracy}%`} label="ความแม่นยำ" accent="var(--good)" />
          <StatCard value={overall.mastered} label="เชี่ยวชาญ 🟢" accent="var(--good)" />
          <StatCard value={`${overall.totalStars}/${overall.maxStars}`} label="ดาวสะสม ⭐" accent="var(--warn)" />
        </div>
      </section>

      <section className="section">
        <span className="plabel dim">ความแม่นยำรายวิชา</span>
        <div className="card card-pad mt-8" style={{ height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={subjectData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fill: '#a6b0d6', fontSize: 13 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#6f7bab', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                contentStyle={{
                  background: '#141e42',
                  border: '1px solid rgba(140,165,255,0.4)',
                  borderRadius: 12,
                  color: '#eaf0ff',
                }}
                formatter={(v: number) => [`${v}%`, 'ความแม่นยำ']}
              />
              <Bar dataKey="accuracy" radius={[8, 8, 0, 0]}>
                {subjectData.map((d, i) => (
                  <Cell key={i} fill={d.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {weakTopics.length > 0 && (
        <section className="section">
          <span className="plabel dim">หัวข้อที่ควรพัฒนา</span>
          <div className="card card-pad mt-8 stack gap-16">
            {weakTopics.map((t) => (
              <div key={t.topic} className="stack gap-8">
                <div className="row spread">
                  <span>{t.topic}</span>
                  <span className="mono dim">
                    {t.correct}/{t.answered} · {t.accuracy}%
                  </span>
                </div>
                <div className="pbar accent">
                  <span
                    style={{
                      width: `${t.accuracy}%`,
                      background: t.accuracy >= 70 ? 'var(--good)' : t.accuracy >= 50 ? 'var(--warn)' : 'var(--bad)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <span className="plabel dim">จัดการข้อมูล</span>
        {notice && (
          <div className="panel good mt-8" style={{ marginBottom: 12 }}>
            {notice}
          </div>
        )}
        <div className="card card-pad mt-8">
          <div className="row row-wrap gap-12">
            <button className="btn" onClick={() => exportProgressJSON(data)}>
              ⬇ ส่งออก JSON
            </button>
            <button className="btn" onClick={() => exportProgressCSV(data)}>
              ⬇ ส่งออก CSV
            </button>
            <button className="btn" onClick={() => fileRef.current?.click()}>
              ⬆ นำเข้า JSON
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) onImportFile(f)
                e.target.value = ''
              }}
            />
            <button
              className="btn btn-ghost"
              style={{ color: 'var(--bad)', borderColor: 'var(--bad-soft)' }}
              onClick={() => setConfirmReset(true)}
            >
              ⟲ ล้างข้อมูลทั้งหมด
            </button>
          </div>
          <p className="faint mt-16" style={{ fontSize: 13, lineHeight: 1.6 }}>
            ข้อมูลทั้งหมดเก็บในเบราว์เซอร์ของคุณเท่านั้น (localStorage) ไม่มีการส่งขึ้นเซิร์ฟเวอร์
            แนะนำให้ส่งออกไฟล์เก็บไว้เป็นระยะ หรือใช้เพื่อย้ายไปเครื่องอื่น
          </p>
        </div>
      </section>

      {confirmReset && (
        <ConfirmDialog
          title="ล้างข้อมูลทั้งหมด?"
          message="ความคืบหน้า สถิติ บุ๊กมาร์ก และสตรีกทั้งหมดจะถูกลบถาวร การกระทำนี้ย้อนกลับไม่ได้ แนะนำให้ส่งออกไฟล์สำรองก่อน"
          confirmLabel="ล้างข้อมูล"
          danger
          onConfirm={() => {
            resetAll()
            setConfirmReset(false)
            setNotice('ล้างข้อมูลเรียบร้อยแล้ว')
            setTimeout(() => setNotice(null), 3000)
          }}
          onCancel={() => setConfirmReset(false)}
        />
      )}
    </div>
  )
}
