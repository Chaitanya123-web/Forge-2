import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import BoardsPage from './pages/BoardsPage'
import BoardPage from './pages/BoardPage'

export default function App() {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/"              element={<BoardsPage />} />
          <Route path="/boards/:id"   element={<BoardPage />} />
        </Routes>
      </main>
      <div className="forge-badge">Forge 2 · nmg.labs</div>
    </div>
  )
}
