import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'

const LINKS: { to: string; label: string }[] = [
  { to: '/', label: 'หน้าแรก' },
  { to: '/practice', label: 'ฝึกทำโจทย์' },
  { to: '/daily', label: 'โจทย์ประจำวัน' },
  { to: '/review', label: 'ทบทวนข้อผิด' },
  { to: '/bookmarks', label: 'บุ๊กมาร์ก' },
  { to: '/stats', label: 'สถิติ' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="site-header">
      <div className="container inner">
        <Link to="/" className="brand-mark" onClick={() => setOpen(false)}>
          <span className="logo">🔬</span>
          <span>PSW Science Challenge</span>
        </Link>

        <nav className={`nav-links ${open ? 'open' : ''}`}>
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <button
          className="hamburger"
          aria-label={open ? 'ปิดเมนู' : 'เปิดเมนู'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? '✕' : '☰'}
        </button>
      </div>
    </header>
  )
}
