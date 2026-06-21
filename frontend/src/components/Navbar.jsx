import { Link } from 'react-router-dom'
import { LayoutDashboard } from 'lucide-react'

export default function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <div className="navbar-logo">K</div>
        <span className="navbar-title">Forge2 Kanban</span>
        <span className="navbar-badge">Qualifier</span>
      </Link>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
        <LayoutDashboard size={14} />
        Built by Hermes + OpenClaw
      </div>
    </nav>
  )
}
