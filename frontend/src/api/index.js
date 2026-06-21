import axios from 'axios'

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:8000') + '/api',
  headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
})

// Boards
export const getBoards      = ()           => api.get('/boards')
export const createBoard    = (data)       => api.post('/boards', data)
export const getBoard       = (id)         => api.get(`/boards/${id}`)
export const updateBoard    = (id, data)   => api.put(`/boards/${id}`, data)
export const deleteBoard    = (id)         => api.delete(`/boards/${id}`)

// Members
export const getBoardMembers  = (boardId)           => api.get(`/boards/${boardId}/members`)
export const addBoardMember   = (boardId, data)     => api.post(`/boards/${boardId}/members`, data)
export const removeBoardMember= (boardId, userId)   => api.delete(`/boards/${boardId}/members/${userId}`)

// Tags
export const getBoardTags   = (boardId)         => api.get(`/boards/${boardId}/tags`)
export const createTag      = (boardId, data)   => api.post(`/boards/${boardId}/tags`, data)
export const deleteTag      = (tagId)           => api.delete(`/tags/${tagId}`)

// Lists
export const getBoardLists  = (boardId)         => api.get(`/boards/${boardId}/lists`)
export const createList     = (boardId, data)   => api.post(`/boards/${boardId}/lists`, data)
export const updateList     = (listId, data)    => api.put(`/lists/${listId}`, data)
export const deleteList     = (listId)          => api.delete(`/lists/${listId}`)
export const reorderLists   = (boardId, order)  => api.post(`/boards/${boardId}/lists/reorder`, { order })

// Cards
export const getListCards   = (listId)          => api.get(`/lists/${listId}/cards`)
export const createCard     = (listId, data)    => api.post(`/lists/${listId}/cards`, data)
export const getCard        = (cardId)          => api.get(`/cards/${cardId}`)
export const updateCard     = (cardId, data)    => api.put(`/cards/${cardId}`, data)
export const deleteCard     = (cardId)          => api.delete(`/cards/${cardId}`)
export const moveCard       = (cardId, data)    => api.post(`/cards/${cardId}/move`, data)
export const attachTag      = (cardId, tagId)   => api.post(`/cards/${cardId}/tags/${tagId}`)
export const detachTag      = (cardId, tagId)   => api.delete(`/cards/${cardId}/tags/${tagId}`)

// Comments
export const getComments    = (cardId)          => api.get(`/cards/${cardId}/comments`)
export const createComment  = (cardId, data)    => api.post(`/cards/${cardId}/comments`, data)
export const deleteComment  = (commentId)       => api.delete(`/comments/${commentId}`)

// Users
export const getUsers       = ()           => api.get('/users')
export const createUser     = (data)       => api.post('/users', data)

export default api
