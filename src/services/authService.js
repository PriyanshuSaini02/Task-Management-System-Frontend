import api from './api'

export const registerUser = async (name, email, password, role) => {
  const res = await api.post('/auth/register', { name, email, password, role })
  return res.data
}

export const loginUser = async (email, password) => {
  const res = await api.post('/auth/login', { email, password })
  return res.data
}

export const getMyProfile = async () => {
  const res = await api.get('/auth/me')
  return res.data
}
