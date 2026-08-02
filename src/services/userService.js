import api from './api'

export const getUsers = async (role) => {
  const res = await api.get('/users', { params: role ? { role } : {} })
  return res.data
}
