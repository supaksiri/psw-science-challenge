import { Outlet } from 'react-router-dom'
import { Header } from './Header'

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row spread row-wrap gap-12">
          <span>PSW Science Challenge · คลังโจทย์วิทยาศาสตร์แข่งขัน 120 ข้อ</span>
          <span className="faint">พัฒนาโดย คุณครูสุพักตร์ศิริ พืชสิงห์</span>
        </div>
      </div>
    </footer>
  )
}

export function Layout() {
  return (
    <div className="app-shell">
      <Header />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
