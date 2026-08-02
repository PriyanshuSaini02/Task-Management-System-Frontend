import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getProjects, createProject } from '../services/projectService'
import { getUsers } from '../services/userService'
import '../styles/Projects.css'

const Projects = () => {
  const { currentUser } = useAuth()
  const navigate = useNavigate()

  const [projects, setProjects] = useState([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [managers, setManagers] = useState([])
  const [members, setMembers] = useState([])
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    deadline: '',
    manager: '',
    members: []
  })
  const [formError, setFormError] = useState('')

  const fetchProjects = async () => {
    setLoading(true)
    try {
      const data = await getProjects({ page, search })
      setProjects(data.projects)
      setPages(data.pages)
    } catch (err) {
      setError(err.response?.data?.message || 'failed to load projects')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProjects()
  }, [page, search])

  useEffect(() => {
    if (currentUser.role === 'admin' && showForm) {
      getUsers('manager').then(setManagers)
      getUsers('member').then(setMembers)
    }
  }, [showForm])

  const handleCreate = async (e) => {
    e.preventDefault()
    setFormError('')
    try {
      await createProject(formData)
      setShowForm(false)
      setFormData({ title: '', description: '', deadline: '', manager: '', members: [] })
      setPage(1)
      fetchProjects()
    } catch (err) {
      setFormError(err.response?.data?.message || 'failed to create project')
    }
  }

  const handleMembersChange = (e) => {
    const selected = Array.from(e.target.selectedOptions, (option) => option.value)
    setFormData({ ...formData, members: selected })
  }

  return (
    <div>
      <div className="page-header">
        <h2>Projects</h2>
        {currentUser.role === 'admin' && (
          <button className="btn" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : 'New Project'}
          </button>
        )}
      </div>

      {showForm && (
        <div className="card form-card">
          {formError && <p className="error-text">{formError}</p>}
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                rows="3"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Deadline</label>
              <input
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Project Manager</label>
              <select
                value={formData.manager}
                onChange={(e) => setFormData({ ...formData, manager: e.target.value })}
              >
                <option value="">Select manager</option>
                {managers.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Team Members</label>
              <select multiple value={formData.members} onChange={handleMembersChange}>
                {members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn">
              Create Project
            </button>
          </form>
        </div>
      )}

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => {
            setPage(1)
            setSearch(e.target.value)
          }}
        />
      </div>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Loading projects...</p>
      ) : projects.length === 0 ? (
        <p>No projects found.</p>
      ) : (
        <div className="project-grid">
          {projects.map((project) => (
            <div
              key={project._id}
              className="card project-card"
              onClick={() => navigate(`/projects/${project._id}`)}
            >
              <h3>{project.title}</h3>
              <p className="project-desc">{project.description}</p>
              <p className="project-meta">Deadline: {new Date(project.deadline).toLocaleDateString()}</p>
              <p className="project-meta">Manager: {project.manager ? project.manager.name : 'Not assigned'}</p>
              <p className="project-meta">Members: {project.members.length}</p>
            </div>
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="pagination">
          <button className="btn btn-small btn-outline" disabled={page === 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>
            Page {page} of {pages}
          </span>
          <button className="btn btn-small btn-outline" disabled={page === pages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  )
}

export default Projects
