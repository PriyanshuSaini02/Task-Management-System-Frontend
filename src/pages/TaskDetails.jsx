import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getTaskById, updateTask, deleteTask, getTaskComments, addTaskComment } from '../services/taskService'
import '../styles/TaskDetails.css'

const TaskDetails = () => {
  const { id } = useParams()
  const { currentUser } = useAuth()
  const navigate = useNavigate()

  const [task, setTask] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [editMode, setEditMode] = useState(false)
  const [editData, setEditData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'todo',
    dueDate: ''
  })
  const [editError, setEditError] = useState('')

  const [statusValue, setStatusValue] = useState('todo')
  const [statusError, setStatusError] = useState('')

  const [commentText, setCommentText] = useState('')
  const [commentError, setCommentError] = useState('')

  const loadTask = async () => {
    setLoading(true)
    try {
      const data = await getTaskById(id)
      setTask(data)
      setStatusValue(data.status)
      setEditData({
        title: data.title,
        description: data.description || '',
        priority: data.priority,
        status: data.status,
        dueDate: data.dueDate.slice(0, 10)
      })
    } catch (err) {
      setError(err.response?.data?.message || 'failed to load task')
    } finally {
      setLoading(false)
    }
  }

  const loadComments = async () => {
    try {
      const data = await getTaskComments(id)
      setComments(data)
    } catch (err) {
      setComments([])
    }
  }

  useEffect(() => {
    loadTask()
    loadComments()
  }, [id])

  if (loading) return <p>Loading task...</p>
  if (error) return <p className="error-text">{error}</p>
  if (!task) return null

  const isAdmin = currentUser.role === 'admin'
  const isProjectManager =
    task.project.manager === currentUser._id || task.project.manager?._id === currentUser._id
  const isAssigned =
    task.assignedTo && (task.assignedTo._id === currentUser._id || task.assignedTo === currentUser._id)
  const canManage = isAdmin || isProjectManager

  const handleUpdate = async (e) => {
    e.preventDefault()
    setEditError('')
    try {
      const updated = await updateTask(id, editData)
      setTask({ ...task, ...updated })
      setEditMode(false)
    } catch (err) {
      setEditError(err.response?.data?.message || 'failed to update task')
    }
  }

  const handleStatusUpdate = async (e) => {
    e.preventDefault()
    setStatusError('')
    try {
      const updated = await updateTask(id, { status: statusValue })
      setTask({ ...task, status: updated.status })
    } catch (err) {
      setStatusError(err.response?.data?.message || 'failed to update status')
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) return
    try {
      await deleteTask(id)
      navigate('/tasks')
    } catch (err) {
      setError(err.response?.data?.message || 'failed to delete task')
    }
  }

  const handleAddComment = async (e) => {
    e.preventDefault()
    setCommentError('')
    if (!commentText.trim()) return
    try {
      const newComment = await addTaskComment(id, commentText)
      setComments([...comments, newComment])
      setCommentText('')
    } catch (err) {
      setCommentError(err.response?.data?.message || 'failed to add comment')
    }
  }

  return (
    <div>
      <Link to="/tasks" className="back-link">
        &larr; Back to Tasks
      </Link>

      <div className="card task-detail-card">
        {editMode ? (
          <form onSubmit={handleUpdate}>
            {editError && <p className="error-text">{editError}</p>}
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={editData.title}
                onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                rows="3"
                value={editData.description}
                onChange={(e) => setEditData({ ...editData, description: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select
                value={editData.priority}
                onChange={(e) => setEditData({ ...editData, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={editData.status} onChange={(e) => setEditData({ ...editData, status: e.target.value })}>
                <option value="todo">Todo</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                value={editData.dueDate}
                onChange={(e) => setEditData({ ...editData, dueDate: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn btn-small">
              Save
            </button>
            <button
              type="button"
              className="btn btn-small btn-outline"
              onClick={() => setEditMode(false)}
              style={{ marginLeft: '8px' }}
            >
              Cancel
            </button>
          </form>
        ) : (
          <>
            <div className="page-header">
              <h2>{task.title}</h2>
              {canManage && (
                <div>
                  <button className="btn btn-small" onClick={() => setEditMode(true)}>
                    Edit
                  </button>
                  <button className="btn btn-small btn-danger" onClick={handleDelete} style={{ marginLeft: '8px' }}>
                    Delete
                  </button>
                </div>
              )}
            </div>
            <p>{task.description || 'No description provided.'}</p>
            <p className="project-meta">Project: {task.project.title}</p>
            <p className="project-meta">Assigned To: {task.assignedTo ? task.assignedTo.name : 'Unassigned'}</p>
            <p className="project-meta">
              Priority: <span className={`badge badge-${task.priority}`}>{task.priority}</span>
            </p>
            <p className="project-meta">
              Status: <span className={`badge badge-${task.status}`}>{task.status}</span>
            </p>
            <p className="project-meta">Due Date: {new Date(task.dueDate).toLocaleDateString()}</p>
            {task.attachment && <p className="project-meta">Attachment: {task.attachment}</p>}
          </>
        )}

        {!canManage && isAssigned && !editMode && (
          <form onSubmit={handleStatusUpdate} className="status-form">
            {statusError && <p className="error-text">{statusError}</p>}
            <div className="form-group">
              <label>Update Status</label>
              <select value={statusValue} onChange={(e) => setStatusValue(e.target.value)}>
                <option value="todo">Todo</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <button type="submit" className="btn btn-small">
              Update Status
            </button>
          </form>
        )}
      </div>

      <div className="card comments-card">
        <h3>Comments</h3>
        {comments.length === 0 ? (
          <p>No comments yet.</p>
        ) : (
          <ul className="comment-list">
            {comments.map((comment) => (
              <li key={comment._id} className="comment-item">
                <div className="comment-header">
                  <span className="comment-author">{comment.user.name}</span>
                  <span className="comment-date">{new Date(comment.createdAt).toLocaleString()}</span>
                </div>
                <p>{comment.text}</p>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleAddComment} className="comment-form">
          {commentError && <p className="error-text">{commentError}</p>}
          <textarea
            rows="2"
            placeholder="Write a comment..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <button type="submit" className="btn btn-small">
            Post Comment
          </button>
        </form>
      </div>
    </div>
  )
}

export default TaskDetails
