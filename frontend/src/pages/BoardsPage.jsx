import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, LayoutDashboard, Users, X } from 'lucide-react'
import { getBoards, createBoard } from '../api'

export default function BoardsPage() {
  const [boards, setBoards]       = useState([])
  const [loading, setLoading]     = useState(true)
  const [showForm, setShowForm]   = useState(false)
  const [formData, setFormData]   = useState({ name: '', description: '' })
  const [creating, setCreating]   = useState(false)

  useEffect(() => {
    getBoards()
      .then(r => setBoards(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!formData.name.trim()) return
    setCreating(true)
    try {
      const r = await createBoard(formData)
      setBoards(prev => [...prev, r.data])
      setFormData({ name: '', description: '' })
      setShowForm(false)
    } catch (err) {
      console.error(err)
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="boards-page">
      <div className="page-header">
        <h1 className="page-title">Your Boards</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)} id="create-board-btn">
          <Plus size={16} />
          New Board
        </button>
      </div>

      {showForm && (
        <form className="create-board-form" onSubmit={handleCreate} style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>Create a Board</h3>
            <button type="button" className="btn-icon" onClick={() => setShowForm(false)}>
              <X size={16} />
            </button>
          </div>
          <input
            id="board-name-input"
            className="form-input"
            placeholder="Board name *"
            value={formData.name}
            onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
            autoFocus
            required
          />
          <input
            id="board-desc-input"
            className="form-input"
            placeholder="Description (optional)"
            value={formData.description}
            onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
          />
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="submit" className="btn btn-primary btn-sm" disabled={creating} id="submit-create-board">
              {creating ? 'Creating…' : 'Create Board'}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          Loading boards…
        </div>
      ) : boards.length === 0 && !showForm ? (
        <div className="empty-state">
          <LayoutDashboard size={40} style={{ margin: '0 auto 16px', display: 'block', color: 'var(--accent)' }} />
          <h3>No boards yet</h3>
          <p>Create your first board to get started.</p>
          <button className="btn btn-primary" style={{ margin: '16px auto 0', display: 'flex' }} onClick={() => setShowForm(true)}>
            <Plus size={16} /> New Board
          </button>
        </div>
      ) : (
        <div className="boards-grid">
          {boards.map(board => (
            <Link key={board.id} to={`/boards/${board.id}`} className="board-card" id={`board-${board.id}`}>
              <div className="board-card-name">{board.name}</div>
              {board.description && (
                <div className="board-card-desc">{board.description}</div>
              )}
              <div className="board-card-meta">
                <span className="board-card-stat">
                  <Users size={12} />
                  {board.members_count ?? 0} member{board.members_count !== 1 ? 's' : ''}
                </span>
              </div>
            </Link>
          ))}
          <button className="board-card board-card-new" onClick={() => setShowForm(true)} id="new-board-tile">
            <Plus size={20} />
            <span style={{ fontSize: '13px' }}>New Board</span>
          </button>
        </div>
      )}
    </div>
  )
}
