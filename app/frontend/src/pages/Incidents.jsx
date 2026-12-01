
import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  ClipboardList,
} from 'lucide-react'

import MainLayout from '../components/layout/MainLayout'
import IncidentForm from '../components/incidents/IncidentForm'
import IncidentDetails from '../components/incidents/IncidentDetails'
import StatusBadge from '../components/incidents/StatusBadge'
import PriorityBadge from '../components/incidents/PriorityBadge'

import {
  getIncidents,
  createIncident,
  updateIncident,
  deleteIncident,
} from '../services/incidentService'

import { useAuth } from '../context/AuthContext'

export default function Incidents() {
  const { user } = useAuth()

  const [incidents, setIncidents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editingIncident, setEditingIncident] = useState(null)
  const [selectedIncident, setSelectedIncident] = useState(null)

  const isAdmin = user?.role === 'Admin'
  const canManage = ['Admin', 'Support'].includes(user?.role)

  const loadIncidents = async () => {
    try {
      setError('')
      const data = await getIncidents()
      setIncidents(data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load incidents. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadIncidents()
  }, [])

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const query = search.toLowerCase()

      const matchesSearch =
        incident.id.toLowerCase().includes(query) ||
        incident.title.toLowerCase().includes(query)

      const matchesStatus =
        statusFilter === 'All' || incident.status === statusFilter

      const matchesPriority =
        priorityFilter === 'All' || incident.priority === priorityFilter

      const matchesCategory =
        categoryFilter === 'All' || incident.category === categoryFilter

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesCategory
      )
    })
  }, [incidents, search, statusFilter, priorityFilter, categoryFilter])

  const handleCreate = async (data) => {
    try {
      setError('')
      const newIncident = await createIncident(data)
      setIncidents((previous) => [newIncident, ...previous])
      setShowForm(false)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not create the incident.'
      )
    }
  }

  const handleUpdate = async (data) => {
    try {
      setError('')

      const updatedIncident = await updateIncident(
        editingIncident.backendId,
        data
      )

      setIncidents((previous) =>
        previous.map((incident) =>
          incident.backendId === updatedIncident.backendId
            ? updatedIncident
            : incident
        )
      )

      setEditingIncident(null)
      setShowForm(false)
      setSelectedIncident(null)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not update the incident.'
      )
    }
  }

  const handleDelete = async (incident) => {
    if (!isAdmin) return

    const confirmed = window.confirm(
      `Are you sure you want to delete ${incident.id}?`
    )

    if (!confirmed) return

    try {
      setError('')
      await deleteIncident(incident.backendId)

      setIncidents((previous) =>
        previous.filter(
          (item) => item.backendId !== incident.backendId
        )
      )

      setSelectedIncident(null)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not delete the incident.'
      )
    }
  }

  const handleStatusChange = async (incident, status) => {
    if (!canManage) return

    try {
      setError('')

      const updatedIncident = await updateIncident(
        incident.backendId,
        { status }
      )

      setIncidents((previous) =>
        previous.map((item) =>
          item.backendId === updatedIncident.backendId
            ? updatedIncident
            : item
        )
      )

      if (
        selectedIncident?.backendId === updatedIncident.backendId
      ) {
        setSelectedIncident(updatedIncident)
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not update incident status.'
      )
      loadIncidents()
    }
  }

  const openEdit = (incident) => {
    if (!canManage) return

    setSelectedIncident(null)
    setEditingIncident(incident)
    setShowForm(true)
  }

  const inputClass =
    'rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500'

  return (
    <MainLayout>
      <div className="space-y-6">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Incident Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Create, track and manage your technical incidents.
            </p>
          </div>

          <button
            onClick={() => {
              setEditingIncident(null)
              setShowForm(true)
            }}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={18} />
            Create Incident
          </button>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              onClick={loadIncidents}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ['Total', incidents.length],
            ['Open', incidents.filter((i) => i.status === 'Open').length],
            [
              'In Progress',
              incidents.filter((i) => i.status === 'In Progress').length,
            ],
            [
              'Critical',
              incidents.filter((i) => i.priority === 'Critical').length,
            ],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-2xl font-bold text-slate-800">
                {value}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-slate-800">
                {user?.role === 'Employee' ? 'My Incidents' : 'All Incidents'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {filteredIncidents.length} incident(s) found
              </p>
            </div>
          </div>

          <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <Search
                className="absolute left-3 top-3 text-slate-400"
                size={17}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by ID or title..."
                className={`${inputClass} w-full pl-10`}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={inputClass}
            >
              <option value="All">All statuses</option>
              {['Open', 'In Progress', 'Resolved', 'Closed'].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className={inputClass}
            >
              <option value="All">All priorities</option>
              {['Low', 'Medium', 'High', 'Critical'].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={inputClass}
            >
              <option value="All">All categories</option>
              {[
                'IT Support',
                'Application',
                'AWS Infrastructure',
                'Database',
                'Network',
                'Deployment',
                'Hardware',
                'Access',
              ].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-4">Incident</th>
                  <th className="px-4 py-4">Category</th>
                  <th className="px-4 py-4">Priority</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4">Assignee</th>
                  <th className="px-4 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-4 py-12 text-center text-slate-500"
                    >
                      Loading incidents...
                    </td>
                  </tr>
                ) : filteredIncidents.map((incident) => (
                  <tr
                    key={incident.backendId}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-800">
                        {incident.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {incident.id}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {incident.category}
                    </td>

                    <td className="px-4 py-4">
                      <PriorityBadge priority={incident.priority} />
                    </td>

                    <td className="px-4 py-4">
                      {canManage ? (
                        <select
                          value={incident.status}
                          onChange={(e) =>
                            handleStatusChange(incident, e.target.value)
                          }
                          className="max-w-32 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs"
                          aria-label={`Change status for ${incident.id}`}
                        >
                          {[
                            'Open',
                            'In Progress',
                            'Resolved',
                            'Closed',
                          ].map((item) => (
                            <option key={item}>{item}</option>
                          ))}
                        </select>
                      ) : (
                        <StatusBadge status={incident.status} />
                      )}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {incident.assignee || 'Unassigned'}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          title="View details"
                          onClick={() => setSelectedIncident(incident)}
                          className="rounded-md p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Eye size={17} />
                        </button>

                        {canManage && (
                          <button
                            title="Edit incident"
                            onClick={() => openEdit(incident)}
                            className="rounded-md p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-600"
                          >
                            <Pencil size={17} />
                          </button>
                        )}

                        {isAdmin && (
                          <button
                            title="Delete incident"
                            onClick={() => handleDelete(incident)}
                            className="rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!loading && filteredIncidents.length === 0 && (
            <div className="py-12 text-center">
              <ClipboardList
                className="mx-auto text-slate-300"
                size={35}
              />
              <p className="mt-3 font-medium text-slate-600">
                No incidents found
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Try changing your filters or create a new incident.
              </p>
            </div>
          )}
        </div>

        {showForm && (
          <IncidentForm
            incident={editingIncident}
            onSubmit={editingIncident ? handleUpdate : handleCreate}
            onClose={() => {
              setShowForm(false)
              setEditingIncident(null)
            }}
          />
        )}

        {selectedIncident && (
          <IncidentDetails
            incident={selectedIncident}
            onClose={() => setSelectedIncident(null)}
            onEdit={openEdit}
          />
        )}
      </div>
    </MainLayout>
  )
}
