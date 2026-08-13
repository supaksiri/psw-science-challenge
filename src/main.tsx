import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/global.css'
import { validateQuestionBank } from './data'

// ตรวจสอบคลังข้อสอบตอนพัฒนา หากพบปัญหาจะเตือนใน console
if (import.meta.env.DEV) {
  const report = validateQuestionBank()
  if (!report.ok) {
    console.warn('⚠️ คลังข้อสอบมีปัญหา:', report.issues)
  } else {
    console.info(`✅ คลังข้อสอบพร้อม: ${report.total} ข้อ`, report.perSubject)
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
