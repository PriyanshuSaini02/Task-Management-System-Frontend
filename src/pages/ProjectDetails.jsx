import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getProjectById, updateProject, deleteProject } from '../services/projectService'
import { getTasks, createTask } from '../services/taskService'
import '../styles/ProjectDetails.css'

const ProjectDetails = () => {
  const { id } = useParams()
  const { currentUser } = useAuth()
  const navigate = useNavigate()

  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [editMode, setEditMode] = useState(false)
  const [editData, setEditData] = useState({ title: '', description: '', deadline: '' })
  const [editError, setEditError] = useState('')

  const [showTaskForm, setShowTaskForm] = useState(false)
  const [taskFormData, setTaskFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'medium',
    dueDate: ''
  })
  const [taskError, setTaskError] = useState('')

  const loadProject = async () => {
    setLoading(true)
    try {
      const data = await getProjectById(id)
      setProject(data)
      setEditData({
        title: data.title,
        description: data.description,
        deadline: data.deadline.slice(0, 10)
      })
    } catch (err) {
      setError(err.response?.data?.message || 'failed to load project')
    } finally {
      setLoading(false)
    }
  }

  const loadTasks = async () => {
    try {
      const data = await getTasks({ project: id, limit: 50 })
      setTasks(data.tasks)
    } catch (err) {
      setTasks([])
    }
  }

  useEffect(() => {
    loadProject()
    loadTasks()
  }, [id])

  const isAdmin = currentUser.role === 'admin'
  const isProjectManager = project && project.manager && project.manager._id === currentUser._id
  const canManage = isAdmin || isProjectManager

  const handleUpdate = async (e) => {
    e.preventDefault()
    setEditError('')
    try {
      const updated = await updateProject(id, editData)
      setProject({ ...project, ...updated })
      setEditMode(false)
    } catch (err) {
      setEditError(err.response?.data?.message || 'failed to update project')
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this project?')) return
    try {
      await deleteProject(id)
      navigate('/projects')
    } catch (err) {
      setError(err.response?.data?.message || 'failed to delete project')
    }
  }

  const handleCreateTask = async (e) => {
    e.preventDefault()
    setTaskError('')
    try {
      await createTask({ ...taskFormData, project: id })
      setShowTaskForm(false)
      setTaskFormData({ title: '', description: '', assignedTo: '', priority: 'medium', dueDate: '' })
      loadTasks()
    } catch (err) {
      setTaskError(err.response?.data?.message || 'failed to create task')
    }
  }

  if (loading) return <p>Loading project...</p>
  if (error) return <p className="error-text">{error}</p>
  if (!project) return null

  return (
    <div>
      <Link to="/projects" className="back-link">
        &larr; Back to Projects
      </Link>

      <div className="card project-detail-card">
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
                required
              />
            </div>
            <div className="form-group">
              <label>Deadline</label>
              <input
                type="date"
                value={editData.deadline}
                onChange={(e) => setEditData({ ...editData, deadline: e.target.value })}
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
              <h2>{project.title}</h2>
              {canManage && (
                <div>
                  <button className="btn btn-small" onClick={() => setEditMode(true)}>
                    Edit
                  </button>
                  {isAdmin && (
                    <button
                      className="btn btn-small btn-danger"
                      onClick={handleDelete}
                      style={{ marginLeft: '8px' }}
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
            <p>{project.description}</p>
            <p className="project-meta">Deadline: {new Date(project.deadline).toLocaleDateString()}</p>
            <p className="project-meta">Manager: {project.manager ? project.manager.name : 'Not assigned'}</p>
            <p className="project-meta">Members: {project.members.map((m) => m.name).join(', ') || 'None'}</p>
          </>
        )}
      </div>

      <div className="page-header" style={{ marginTop: '24px' }}>
        <h3>Tasks</h3>
        {canManage && (
          <button className="btn btn-small" onClick={() => setShowTaskForm(!showTaskForm)}>
            {showTaskForm ? 'Cancel' : 'New Task'}
          </button>
        )}
      </div>

      {showTaskForm && (
        <div className="card form-card">
          {taskError && <p className="error-text">{taskError}</p>}
          <form onSubmit={handleCreateTask}>
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={taskFormData.title}
                onChange={(e) => setTaskFormData({ ...taskFormData, title: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                rows="2"
                value={taskFormData.description}
                onChange={(e) => setTaskFormData({ ...taskFormData, description: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Assign To</label>
              <select
                value={taskFormData.assignedTo}
                onChange={(e) => setTaskFormData({ ...taskFormData, assignedTo: e.target.value })}
              >
                <option value="">Unassigned</option>
                {project.members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select
                value={taskFormData.priority}
                onChange={(e) => setTaskFormData({ ...taskFormData, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                value={taskFormData.dueDate}
                onChange={(e) => setTaskFormData({ ...taskFormData, dueDate: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn">
              Create Task
            </button>
          </form>
        </div>
      )}

      {tasks.length === 0 ? (
        <p>No tasks yet for this project.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Assigned To</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Due Date</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task._id} className="clickable-row" onClick={() => navigate(`/tasks/${task._id}`)}>
                <td>{task.title}</td>
                <td>{task.assignedTo ? task.assignedTo.name : 'Unassigned'}</td>
                <td>
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                </td>
                <td>
                  <span className={`badge badge-${task.status}`}>{task.status}</span>
                </td>
                <td>{new Date(task.dueDate).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default ProjectDetails
