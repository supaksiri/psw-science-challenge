import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ProgressProvider } from './hooks/useProgress'
import { Layout } from './components/Layout'
import { WelcomeModal } from './components/modals'
import { HomePage } from './pages/HomePage'
import { PracticeSetupPage } from './pages/PracticeSetupPage'
import { SessionRunner } from './pages/SessionRunner'
import { DailyChallengePage } from './pages/DailyChallengePage'
import { ReviewMistakesPage } from './pages/ReviewMistakesPage'
import { BookmarksPage } from './pages/BookmarksPage'
import { StatsPage } from './pages/StatsPage'

export default function App() {
  return (
    <ProgressProvider>
      <HashRouter>
        <WelcomeModal />
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="practice" element={<PracticeSetupPage />} />
            <Route path="session" element={<SessionRunner />} />
            <Route path="daily" element={<DailyChallengePage />} />
            <Route path="review" element={<ReviewMistakesPage />} />
            <Route path="bookmarks" element={<BookmarksPage />} />
            <Route path="stats" element={<StatsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </ProgressProvider>
  )
}
