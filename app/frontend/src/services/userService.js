import api from './api'

export async function getUsers() {
  const response = await api.get('/users')
  return response.data.users
}

export async function createUser(data) {
  const response = await api.post('/users', data)
  return response.data.user
}

export async function updateUser(id, data) {
  const response = await api.put(`/users/${id}`, data)
  return response.data.user
}

export async function updateUserStatus(id, status) {
  const response = await api.patch(`/users/${id}/status`, {
    status,
  })

  return response.data.user
}