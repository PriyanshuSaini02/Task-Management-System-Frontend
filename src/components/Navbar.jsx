import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../styles/Navbar.css'

const Navbar = () => {
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="navbar">
      <div className="navbar-brand">Task Management System</div>
      <div className="navbar-user">
        <span>{currentUser.name}</span>
        <span className="navbar-role">{currentUser.role}</span>
        <button className="btn btn-small btn-outline" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  )
}

export default Navbar
