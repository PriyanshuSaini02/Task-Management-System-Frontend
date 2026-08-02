import { createContext, useContext, useState } from 'react'
import { loginUser, registerUser } from '../services/authService'

export const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const stored = localStorage.getItem('userInfo')
    return stored ? JSON.parse(stored) : null
  })

  const login = async (email, password) => {
    const data = await loginUser(email, password)
    localStorage.setItem('userInfo', JSON.stringify(data))
    setCurrentUser(data)
    return data
  }

  const register = async (name, email, password, role) => {
    const data = await registerUser(name, email, password, role)
    localStorage.setItem('userInfo', JSON.stringify(data))
    setCurrentUser(data)
    return data
  }

  const logout = () => {
    localStorage.removeItem('userInfo')
    setCurrentUser(null)
  }

  return (
    <AuthContext.Provider value={{ currentUser, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
