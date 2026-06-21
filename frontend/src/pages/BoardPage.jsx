import { useEffect, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import { Plus, ArrowLeft, Calendar, AlertCircle, User } from 'lucide-react'
import { getBoard, createList, createCard, moveCard } from '../api'
import CardModal from '../components/CardModal'

function isOverdue(dateStr) {
  if (!dateStr) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(dateStr)
  return due < today
}

function formatDate(dateStr) {
  if (!dateStr) return null
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function initials(name) {
  if (!name) return '?'
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

export default function BoardPage() {
  const { id } = useParams()
  const [board, setBoard]           = useState(null)
  const [lists, setLists]           = useState([])
  const [loading, setLoading]       = useState(true)
  const [selectedCard, setSelectedCard] = useState(null)
  const [addingList, setAddingList] = useState(false)
  const [newListName, setNewListName] = useState('')
  const [addingCardTo, setAddingCardTo] = useState(null) // list id
  const [newCardTitle, setNewCardTitle] = useState('')

  const fetchBoard = useCallback(() => {
    getBoard(id)
      .then(r => {
        setBoard(r.data)
        setLists(r.data.lists || [])
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => { fetchBoard() }, [fetchBoard])

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result
    if (!destination) return
    if (destination.droppableId === source.droppableId && destination.index === source.index) return

    const cardId    = parseInt(draggableId.replace('card-', ''))
    const newListId = parseInt(destination.droppableId.replace('list-', ''))

    // Optimistic update
    setLists(prev => {
      const next = prev.map(l => ({ ...l, cards: [...(l.cards || [])] }))
      const srcList  = next.find(l => `list-${l.id}` === source.droppableId)
      const dstList  = next.find(l => `list-${l.id}` === destination.droppableId)
      if (!srcList || !dstList) return prev
      const [card]   = srcList.cards.splice(source.index, 1)
      dstList.cards.splice(destination.index, 0, card)
      return next
    })

    try {
      await moveCard(cardId, { list_id: newListId, position: destination.index })
    } catch (err) {
      console.error('Move failed:', err)
      fetchBoard() // revert
    }
  }

  const handleAddList = async (e) => {
    e.preventDefault()
    if (!newListName.trim()) return
    try {
      const r = await createList(id, { name: newListName })
      setLists(prev => [...prev, { ...r.data, cards: [] }])
      setNewListName('')
      setAddingList(false)
    } catch (err) { console.error(err) }
  }

  const handleAddCard = async (e, listId) => {
    e.preventDefault()
    if (!newCardTitle.trim()) return
    try {
      const r = await createCard(listId, { title: newCardTitle })
      setLists(prev => prev.map(l =>
        l.id === listId ? { ...l, cards: [...(l.cards || []), r.data] } : l
      ))
      setNewCardTitle('')
      setAddingCardTo(null)
    } catch (err) { console.error(err) }
  }

  const onCardUpdated = (updatedCard) => {
    setLists(prev => prev.map(l => ({
      ...l,
      cards: (l.cards || []).map(c => c.id === updatedCard.id ? updatedCard : c)
    })))
    setSelectedCard(updatedCard)
  }

  const onCardDeleted = (cardId) => {
    setLists(prev => prev.map(l => ({
      ...l,
      cards: (l.cards || []).filter(c => c.id !== cardId)
    })))
    setSelectedCard(null)
  }

  if (loading) return <div className="loading-state"><div className="spinner" /> Loading board…</div>
  if (!board)  return <div className="loading-state">Board not found.</div>

  return (
    <div className="board-page">
      <div className="board-topbar">
        <Link to="/" className="breadcrumb">
          <ArrowLeft size={14} /> Boards
        </Link>
        <div className="board-topbar-divider" />
        <span className="board-topbar-name">{board.name}</span>
        {board.description && (
          <>
            <div className="board-topbar-divider" />
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{board.description}</span>
          </>
        )}
        <div style={{ flex: 1 }} />
        <div className="board-topbar-members">
          {(board.members || []).slice(0, 5).map(m => (
            <div key={m.id} className="member-avatar" title={m.name}>{initials(m.name)}</div>
          ))}
        </div>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board-columns-area">
          {lists.map(list => (
            <div key={list.id} className="kanban-column">
              <div className="column-header">
                <span className="column-title">
                  {list.name}
                  <span className="column-count">{(list.cards || []).length}</span>
                </span>
              </div>

              <Droppable droppableId={`list-${list.id}`}>
                {(provided, snapshot) => (
                  <div
                    className="column-cards"
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    style={{
                      background: snapshot.isDraggingOver ? 'rgba(99,102,241,0.05)' : undefined,
                      borderRadius: '6px',
                      transition: 'background 0.15s ease',
                    }}
                  >
                    {(list.cards || []).map((card, index) => {
                      const overdue = isOverdue(card.due_date)
                      return (
                        <Draggable key={card.id} draggableId={`card-${card.id}`} index={index}>
                          {(prov, snap) => (
                            <div
                              ref={prov.innerRef}
                              {...prov.draggableProps}
                              {...prov.dragHandleProps}
                              className={`kanban-card${overdue ? ' overdue' : ''}${snap.isDragging ? ' dragging' : ''}`}
                              id={`card-${card.id}`}
                              onClick={() => setSelectedCard(card)}
                            >
                              {(card.tags || []).length > 0 && (
                                <div className="card-tags">
                                  {card.tags.map(tag => (
                                    <span
                                      key={tag.id}
                                      className="tag-chip"
                                      style={{
                                        background: tag.color + '22',
                                        color: tag.color,
                                        border: `1px solid ${tag.color}44`
                                      }}
                                    >
                                      {tag.name}
                                    </span>
                                  ))}
                                </div>
                              )}
                              <div className="card-title">{card.title}</div>
                              <div className="card-meta">
                                <div className="card-due">
                                  {card.due_date && (
                                    <>
                                      {overdue ? (
                                        <AlertCircle size={11} style={{ color: 'var(--danger)' }} />
                                      ) : (
                                        <Calendar size={11} />
                                      )}
                                      <span className={overdue ? 'overdue-label' : ''}>
                                        {formatDate(card.due_date)}
                                      </span>
                                      {overdue && <span className="overdue-badge">Overdue</span>}
                                    </>
                                  )}
                                </div>
                                {card.assigned_user && (
                                  <div className="card-assignee" title={card.assigned_user.name}>
                                    {initials(card.assigned_user.name)}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </Draggable>
                      )
                    })}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>

              <div className="column-footer">
                {addingCardTo === list.id ? (
                  <form className="add-card-form" onSubmit={e => handleAddCard(e, list.id)}>
                    <textarea
                      className="form-textarea"
                      placeholder="Card title…"
                      value={newCardTitle}
                      onChange={e => setNewCardTitle(e.target.value)}
                      autoFocus
                      rows={2}
                      style={{ minHeight: '60px', fontSize: '13px' }}
                    />
                    <div className="flex gap-8">
                      <button type="submit" className="btn btn-primary btn-sm">Add Card</button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setAddingCardTo(null); setNewCardTitle('') }}>Cancel</button>
                    </div>
                  </form>
                ) : (
                  <button
                    className="add-card-btn"
                    id={`add-card-${list.id}`}
                    onClick={() => { setAddingCardTo(list.id); setNewCardTitle('') }}
                  >
                    <Plus size={13} /> Add a card
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* Add list */}
          <div className="add-list-column">
            {addingList ? (
              <div className="kanban-column" style={{ background: 'var(--bg-column)' }}>
                <div style={{ padding: '14px' }}>
                  <form onSubmit={handleAddList} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <input
                      id="new-list-name-input"
                      className="form-input"
                      placeholder="List name…"
                      value={newListName}
                      onChange={e => setNewListName(e.target.value)}
                      autoFocus
                    />
                    <div className="flex gap-8">
                      <button type="submit" className="btn btn-primary btn-sm">Add List</button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAddingList(false)}>Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            ) : (
              <button className="add-list-btn" id="add-list-btn" onClick={() => setAddingList(true)}>
                <Plus size={16} /> Add a list
              </button>
            )}
          </div>
        </div>
      </DragDropContext>

      {selectedCard && (
        <CardModal
          card={selectedCard}
          board={board}
          onClose={() => setSelectedCard(null)}
          onCardUpdated={onCardUpdated}
          onCardDeleted={onCardDeleted}
        />
      )}
    </div>
  )
}
