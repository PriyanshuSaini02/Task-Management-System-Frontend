import { useAuth } from '../context/AuthContext'
import '../styles/Profile.css'

const Profile = () => {
  const { currentUser } = useAuth()

  return (
    <div>
      <h2>My Profile</h2>
      <div className="card profile-card">
        <div className="profile-row">
          <span className="profile-label">Name</span>
          <span>{currentUser.name}</span>
        </div>
        <div className="profile-row">
          <span className="profile-label">Email</span>
          <span>{currentUser.email}</span>
        </div>
        <div className="profile-row">
          <span className="profile-label">Role</span>
          <span className="badge badge-in-progress">{currentUser.role}</span>
        </div>
      </div>
    </div>
  )
}

export default Profile
