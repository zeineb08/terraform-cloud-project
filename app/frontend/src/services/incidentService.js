
import api from './api'

function normalizeIncident(incident) {
  const assignee = incident.assignee

  return {
    ...incident,
    backendId: incident.id,
    id: incident.incidentNumber || `INC-${incident.id}`,
    assignee: assignee
      ? `${assignee.firstName} ${assignee.lastName}`
      : 'Unassigned',
  }
}

export async function getIncidents() {
  const response = await api.get('/incidents')
  return (response.data.incidents || []).map(normalizeIncident)
}

export async function createIncident(data) {
  const payload = {
    title: data.title,
    description: data.description,
    category: data.category,
    priority: data.priority || 'Medium',
    resourceType: data.resourceType || 'Other',
    resourceId: data.resourceId || '',
  }

  const response = await api.post('/incidents', payload)
  return normalizeIncident(response.data.incident)
}

export async function updateIncident(id, updates) {
  const isStatusOnly =
    Object.keys(updates).length === 1 &&
    Object.hasOwn(updates, 'status')

  const response = isStatusOnly
    ? await api.patch(`/incidents/${id}/status`, {
        status: updates.status,
      })
    : await api.put(`/incidents/${id}`, updates)

  return normalizeIncident(response.data.incident)
}

export async function deleteIncident(id) {
  await api.delete(`/incidents/${id}`)
}
