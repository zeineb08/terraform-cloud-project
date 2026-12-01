
import api from './api'

export const loginUser = async (credentials) => {
  const response = await api.post('/auth/login', credentials)

  const { token, user } = response.data

  localStorage.setItem('token', token)
  localStorage.setItem('user', JSON.stringify(user))

  return user
}

export const registerUser = async (userData) => {
  const response = await api.post('/auth/register', userData)
  return response.data
}

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me')
  return response.data.user
}

export const logoutUser = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}
