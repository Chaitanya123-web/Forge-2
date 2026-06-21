import { useEffect, useState, useRef } from 'react'
import {
  X, Tag, User, Calendar, MessageSquare, Trash2, Plus, Check
} from 'lucide-react'
import {
  updateCard, deleteCard,
  getBoardTags, createTag, attachTag, detachTag,
  getBoardMembers,
  getComments, createComment, deleteComment,
} from '../api'

function initials(name) {
  if (!name) return '?'
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

function isOverdue(dateStr) {
  if (!dateStr) return false
  const today = new Date(); today.setHours(0,0,0,0)
  return new Date(dateStr) < today
}

export default function CardModal({ card, board, onClose, onCardUpdated, onCardDeleted }) {
  const [title, setTitle]         = useState(card.title)
  const [desc, setDesc]           = useState(card.description || '')
  const [dueDate, setDueDate]     = useState(card.due_date ? card.due_date.split('T')[0] : '')
  const [assignedTo, setAssignedTo] = useState(card.assigned_to || '')

  const [boardTags, setBoardTags]   = useState([])
  const [cardTags, setCardTags]     = useState(card.tags || [])
  const [members, setMembers]       = useState([])
  const [comments, setComments]     = useState([])

  const [newComment, setNewComment] = useState('')
  const [commentUserId, setCommentUserId] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)

  const [showNewTag, setShowNewTag]   = useState(false)
  const [newTagName, setNewTagName]   = useState('')
  const [newTagColor, setNewTagColor] = useState('#6366f1')

  const [saving, setSaving]   = useState(false)
  const [deleting, setDeleting] = useState(false)

  const titleRef = useRef(null)

  useEffect(() => {
    getBoardTags(board.id).then(r => setBoardTags(r.data)).catch(console.error)
    getBoardMembers(board.id).then(r => setMembers(r.data)).catch(console.error)
    getComments(card.id).then(r => setComments(r.data)).catch(console.error)
  }, [board.id, card.id])

  // Save title on blur
  const saveTitle = async () => {
    if (title === card.title) return
    try {
      const r = await updateCard(card.id, { title })
      onCardUpdated(r.data)
    } catch (err) { console.error(err); setTitle(card.title) }
  }

  // Save description on blur
  const saveDesc = async () => {
    if (desc === (card.description || '')) return
    try {
      const r = await updateCard(card.id, { description: desc })
      onCardUpdated(r.data)
    } catch (err) { console.error(err) }
  }

  // Save due date
  const saveDueDate = async (val) => {
    setDueDate(val)
    try {
      const r = await updateCard(card.id, { due_date: val || null })
      onCardUpdated(r.data)
    } catch (err) { console.error(err) }
  }

  // Assign member
  const saveAssigned = async (val) => {
    setAssignedTo(val)
    try {
      const r = await updateCard(card.id, { assigned_to: val || null })
      onCardUpdated(r.data)
    } catch (err) { console.error(err) }
  }

  // Toggle tag
  const toggleTag = async (tag) => {
    const attached = cardTags.some(t => t.id === tag.id)
    try {
      if (attached) {
        await detachTag(card.id, tag.id)
        setCardTags(prev => prev.filter(t => t.id !== tag.id))
      } else {
        await attachTag(card.id, tag.id)
        setCardTags(prev => [...prev, tag])
      }
    } catch (err) { console.error(err) }
  }

  // Create new tag
  const handleCreateTag = async (e) => {
    e.preventDefault()
    if (!newTagName.trim()) return
    try {
      const r = await createTag(board.id, { name: newTagName, color: newTagColor })
      const tag = r.data
      setBoardTags(prev => [...prev, tag])
      // auto-attach
      await attachTag(card.id, tag.id)
      setCardTags(prev => [...prev, tag])
      setNewTagName(''); setShowNewTag(false)
    } catch (err) { console.error(err) }
  }

  // Submit comment
  const handleComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return
    setSubmittingComment(true)
    try {
      const r = await createComment(card.id, {
        body: newComment,
        user_id: commentUserId || null,
      })
      setComments(prev => [...prev, r.data])
      setNewComment('')
    } catch (err) { console.error(err) }
    finally { setSubmittingComment(false) }
  }

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteComment(commentId)
      setComments(prev => prev.filter(c => c.id !== commentId))
    } catch (err) { console.error(err) }
  }

  // Delete card
  const handleDelete = async () => {
    if (!window.confirm('Delete this card?')) return
    setDeleting(true)
    try {
      await deleteCard(card.id)
      onCardDeleted(card.id)
    } catch (err) { console.error(err); setDeleting(false) }
  }

  const overdue = isOverdue(dueDate)
  const assignedMember = members.find(m => m.id === parseInt(assignedTo))

  // Close on overlay click
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick} id="card-modal-overlay">
      <div className="modal-container" id={`card-modal-${card.id}`}>
        <div className="modal-header">
          <textarea
            ref={titleRef}
            className="modal-card-title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            onBlur={saveTitle}
            rows={2}
            id="card-title-input"
          />
          <button className="modal-close-btn" onClick={onClose} id="modal-close-btn">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="modal-main">
            {/* Tags */}
            <div className="modal-section">
              <div className="modal-section-label">
                <Tag size={12} /> Labels
              </div>
              <div className="tags-list" style={{ marginBottom: '8px' }}>
                {boardTags.map(tag => {
                  const isAttached = cardTags.some(t => t.id === tag.id)
                  return (
                    <button
                      key={tag.id}
                      className={`tag-item ${isAttached ? 'attached' : 'detached'}`}
                      style={{
                        background: tag.color + (isAttached ? '33' : '15'),
                        color: tag.color,
                        border: `2px solid ${tag.color}${isAttached ? 'aa' : '33'}`,
                      }}
                      onClick={() => toggleTag(tag)}
                      id={`tag-${tag.id}`}
                      title={isAttached ? 'Click to remove' : 'Click to add'}
                    >
                      {isAttached && <Check size={10} />}
                      {tag.name}
                    </button>
                  )
                })}
                <button
                  className="tag-item"
                  style={{ background: 'var(--bg-hover)', color: 'var(--text-muted)', border: '2px dashed var(--border)' }}
                  onClick={() => setShowNewTag(!showNewTag)}
                  id="add-tag-btn"
                >
                  <Plus size={10} /> New
                </button>
              </div>
              {showNewTag && (
                <form onSubmit={handleCreateTag} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <input
                    className="form-input"
                    placeholder="Tag name"
                    value={newTagName}
                    onChange={e => setNewTagName(e.target.value)}
                    style={{ flex: 1, minWidth: '120px' }}
                    autoFocus
                    id="new-tag-name"
                  />
                  <input
                    type="color"
                    value={newTagColor}
                    onChange={e => setNewTagColor(e.target.value)}
                    id="new-tag-color"
                    style={{ width: '40px', height: '36px', padding: '2px', background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
                  />
                  <button type="submit" className="btn btn-primary btn-sm" id="create-tag-btn">Create</button>
                </form>
              )}
            </div>

            {/* Description */}
            <div className="modal-section">
              <div className="modal-section-label">Description</div>
              <textarea
                className="form-textarea"
                placeholder="Add a description…"
                value={desc}
                onChange={e => setDesc(e.target.value)}
                onBlur={saveDesc}
                id="card-description-input"
                rows={4}
              />
            </div>

            {/* Comments */}
            <div className="modal-section">
              <div className="modal-section-label">
                <MessageSquare size={12} /> Activity
              </div>
              <div style={{ marginBottom: '12px' }}>
                {comments.length === 0 ? (
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>No comments yet.</p>
                ) : (
                  comments.map(c => (
                    <div key={c.id} className="comment-item">
                      <div className="card-assignee" style={{ width: 30, height: 30, fontSize: 11, flexShrink: 0 }}>
                        {c.user ? initials(c.user.name) : '?'}
                      </div>
                      <div className="comment-body-wrapper">
                        <div className="comment-author">{c.user?.name || 'Anonymous'}</div>
                        <div className="comment-body">{c.body}</div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div className="comment-time">
                            {new Date(c.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                          </div>
                          <button className="btn-icon" onClick={() => handleDeleteComment(c.id)} id={`delete-comment-${c.id}`}>
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleComment} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <textarea
                  className="form-textarea"
                  placeholder="Write a comment…"
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  rows={2}
                  id="comment-input"
                  style={{ minHeight: '60px' }}
                />
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <select
                    className="form-select"
                    value={commentUserId}
                    onChange={e => setCommentUserId(e.target.value)}
                    style={{ width: '140px' }}
                    id="comment-user-select"
                  >
                    <option value="">Anonymous</option>
                    {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={submittingComment} id="submit-comment-btn">
                    {submittingComment ? 'Posting…' : 'Comment'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Sidebar */}
          <div className="modal-sidebar">
            {/* Due Date */}
            <div>
              <div className="modal-section-label" style={{ marginBottom: '6px' }}>
                <Calendar size={11} /> Due Date
              </div>
              <input
                type="date"
                className="due-date-input"
                value={dueDate}
                onChange={e => saveDueDate(e.target.value)}
                id="card-due-date-input"
                style={{ width: '100%' }}
              />
              {dueDate && (
                <div style={{ marginTop: '4px', fontSize: '11px', color: overdue ? 'var(--danger)' : 'var(--text-muted)' }}>
                  {overdue ? '⚠ Overdue' : '✓ On track'}
                </div>
              )}
            </div>

            <div style={{ height: '1px', background: 'var(--border)', margin: '8px 0' }} />

            {/* Assign Member */}
            <div>
              <div className="modal-section-label" style={{ marginBottom: '6px' }}>
                <User size={11} /> Assignee
              </div>
              <select
                className="form-select"
                value={assignedTo}
                onChange={e => saveAssigned(e.target.value)}
                id="card-assignee-select"
                style={{ fontSize: '12px' }}
              >
                <option value="">Unassigned</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              {assignedMember && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '11px', color: 'var(--text-secondary)' }}>
                  <div className="card-assignee" style={{ width: 22, height: 22, fontSize: 9 }}>
                    {initials(assignedMember.name)}
                  </div>
                  {assignedMember.name}
                </div>
              )}
            </div>

            <div style={{ height: '1px', background: 'var(--border)', margin: '8px 0' }} />

            {/* Delete Card */}
            <button
              className="sidebar-action-btn"
              style={{ color: 'var(--danger)', borderColor: 'rgba(239,68,68,0.2)' }}
              onClick={handleDelete}
              disabled={deleting}
              id="delete-card-btn"
            >
              <Trash2 size={13} />
              {deleting ? 'Deleting…' : 'Delete Card'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
