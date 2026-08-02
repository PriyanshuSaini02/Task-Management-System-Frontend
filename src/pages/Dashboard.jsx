import { useState, useEffect } from 'react'
import { Bar, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js'
import { useAuth } from '../context/AuthContext'
import { getDashboardStats } from '../services/dashboardService'
import '../styles/Dashboard.css'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)

const Dashboard = () => {
  const { currentUser } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await getDashboardStats()
        setStats(data)
      } catch (err) {
        setError(err.response?.data?.message || 'failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [])

  if (loading) return <p>Loading dashboard...</p>
  if (error) return <p className="error-text">{error}</p>
  if (!stats) return null

  const taskStatusData = {
    labels: ['Todo', 'In Progress', 'Completed'],
    datasets: [
      {
        label: 'Tasks',
        data: [stats.taskStatusCounts.todo, stats.taskStatusCounts.inProgress, stats.taskStatusCounts.completed],
        backgroundColor: ['#6c757d', '#2f6fed', '#3fa34d']
      }
    ]
  }

  const completedVsPendingData = {
    labels: ['Completed', 'Pending'],
    datasets: [
      {
        data: [stats.completedTasks, stats.pendingTasks],
        backgroundColor: ['#3fa34d', '#e0a800']
      }
    ]
  }

  const projectProgressData = {
    labels: stats.projectProgress.map((p) => p.title),
    datasets: [
      {
        label: 'Percent Complete',
        data: stats.projectProgress.map((p) => p.percent),
        backgroundColor: '#2f6fed'
      }
    ]
  }

  const teamPerformanceData = {
    labels: stats.teamPerformance.map((m) => m.name),
    datasets: [
      {
        label: 'Total Tasks',
        data: stats.teamPerformance.map((m) => m.totalTasks),
        backgroundColor: '#a9bdf5'
      },
      {
        label: 'Completed Tasks',
        data: stats.teamPerformance.map((m) => m.completedTasks),
        backgroundColor: '#3fa34d'
      }
    ]
  }

  return (
    <div>
      <h2>Welcome, {currentUser.name}</h2>

      <div className="stat-cards">
        <div className="card stat-card">
          <p className="stat-label">Total Projects</p>
          <p className="stat-value">{stats.totalProjects}</p>
        </div>
        <div className="card stat-card">
          <p className="stat-label">Total Tasks</p>
          <p className="stat-value">{stats.totalTasks}</p>
        </div>
        <div className="card stat-card">
          <p className="stat-label">Completed Tasks</p>
          <p className="stat-value">{stats.completedTasks}</p>
        </div>
        <div className="card stat-card">
          <p className="stat-label">Pending Tasks</p>
          <p className="stat-value">{stats.pendingTasks}</p>
        </div>
        <div className="card stat-card">
          <p className="stat-label">Overdue Tasks</p>
          <p className="stat-value stat-danger">{stats.overdueTasks}</p>
        </div>
      </div>

      <div className="chart-grid">
        <div className="card chart-card">
          <h3>Task Statistics</h3>
          <div className="chart-wrap">
            <Bar
              data={taskStatusData}
              options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }}
            />
          </div>
        </div>

        <div className="card chart-card">
          <h3>Completed vs Pending Tasks</h3>
          <div className="chart-wrap">
            <Doughnut data={completedVsPendingData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>

        <div className="card chart-card">
          <h3>Project Progress</h3>
          {stats.projectProgress.length === 0 ? (
            <p>No projects yet.</p>
          ) : (
            <div className="chart-wrap">
              <Bar
                data={projectProgressData}
                options={{
                  maintainAspectRatio: false,
                  indexAxis: 'y',
                  plugins: { legend: { display: false } },
                  scales: { x: { min: 0, max: 100 } }
                }}
              />
            </div>
          )}
        </div>

        {stats.teamPerformance.length > 0 && (
          <div className="card chart-card">
            <h3>Team Performance Overview</h3>
            <div className="chart-wrap">
              <Bar data={teamPerformanceData} options={{ maintainAspectRatio: false }} />
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h3>Upcoming Deadlines</h3>
        {stats.upcomingDeadlines.length === 0 ? (
          <p>No upcoming deadlines.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Project</th>
                <th>Assigned To</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>
              {stats.upcomingDeadlines.map((task) => (
                <tr key={task._id}>
                  <td>{task.title}</td>
                  <td>{task.project ? task.project.title : '-'}</td>
                  <td>{task.assignedTo ? task.assignedTo.name : 'Unassigned'}</td>
                  <td>{new Date(task.dueDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default Dashboard
