import { useEffect, useMemo, useState } from 'react'
import {
  Users as UsersIcon,
  ShieldCheck,
  Headset,
  UserRound,
  Search,
  Plus,
  Pencil,
  Power,
  X,
  RefreshCw,
} from 'lucide-react'

import MainLayout from '../components/layout/MainLayout'
import {
  getUsers,
  createUser,
  updateUser,
  updateUserStatus,
} from '../services/userService'

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  role: 'Employee',
}

export default function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [actionUserId, setActionUserId] = useState(null)
  const [formError, setFormError] = useState('')

  // Fetch users
  const loadUsers = async () => {
    try {
      setError('')
      setLoading(true)

      const data = await getUsers()
      setUsers(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load users:', err)
      setError(
        err.response?.data?.message ||
          'Failed to load users. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  // Statistics
  const totalUsers = users.length
  const adminCount = users.filter((u) => u.role === 'Admin').length
  const supportCount = users.filter((u) => u.role === 'Support').length
  const employeeCount = users.filter((u) => u.role === 'Employee').length

  // Search and filters
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const fullName = `${user.firstName} ${user.lastName}`.toLowerCase()
      const searchValue = search.toLowerCase()

      const matchesSearch =
        fullName.includes(searchValue) ||
        user.email.toLowerCase().includes(searchValue)

      const matchesRole =
        roleFilter === 'All' || user.role === roleFilter

      const matchesStatus =
        statusFilter === 'All' || user.status === statusFilter

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, search, roleFilter, statusFilter])

  // Open create modal
  const openCreateModal = () => {
    setEditingUser(null)
    setForm(emptyForm)
    setFormError('')
    setModalOpen(true)
  }

  // Open edit modal
  const openEditModal = (user) => {
    setEditingUser(user)
    setForm({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      password: '',
      role: user.role,
    })
    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (saving) return

    setModalOpen(false)
    setEditingUser(null)
    setForm(emptyForm)
    setFormError('')
  }

  // Form inputs
  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Create or update user
  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')

    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim()) {
      setFormError('Please complete all required fields.')
      return
    }

    if (!editingUser && form.password.length < 8) {
      setFormError('Password must contain at least 8 characters.')
      return
    }

    setSaving(true)

    try {
      if (editingUser) {
        await updateUser(editingUser.id, {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          role: form.role,
        })
      } else {
        await createUser({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
        })
      }

      setModalOpen(false)
      setEditingUser(null)
      setForm(emptyForm)

      await loadUsers()
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          'Unable to save user. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Activate or deactivate user
  const handleToggleStatus = async (user) => {
    const newStatus = user.status === 'Active' ? 'Inactive' : 'Active'

    setActionUserId(user.id)

    try {
      await updateUserStatus(user.id, newStatus)

      setUsers((previous) =>
        previous.map((item) =>
          item.id === user.id
            ? { ...item, status: newStatus }
            : item
        )
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to update user status.'
      )
    } finally {
      setActionUserId(null)
    }
  }

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  const labelClass = 'text-sm font-medium text-slate-700'

  return (
    <MainLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Users
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage IncidentHub users, roles and account status.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add User
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Users"
            value={totalUsers}
            icon={UsersIcon}
            color="blue"
          />

          <StatCard
            title="Administrators"
            value={adminCount}
            icon={ShieldCheck}
            color="purple"
          />

          <StatCard
            title="Support Team"
            value={supportCount}
            icon={Headset}
            color="amber"
          />

          <StatCard
            title="Employees"
            value={employeeCount}
            icon={UserRound}
            color="green"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{error}</p>

            <button
              onClick={loadUsers}
              className="inline-flex shrink-0 items-center gap-1 font-semibold hover:underline"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            {/* Search */}
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or email..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Role filter */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="All">All Roles</option>
              <option value="Admin">Admin</option>
              <option value="Support">Support</option>
              <option value="Employee">Employee</option>
            </select>

            {/* Status filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <button
              onClick={loadUsers}
              title="Refresh users"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-3 py-2.5 text-slate-600 transition hover:bg-slate-50"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-800">
              User Directory
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {filteredUsers.length} user(s) found
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Created</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-5 py-12 text-center">
                      <div className="inline-flex items-center gap-2 text-sm text-slate-500">
                        <RefreshCw size={16} className="animate-spin" />
                        Loading users...
                      </div>
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-5 py-12 text-center">
                      <UsersIcon
                        size={32}
                        className="mx-auto text-slate-300"
                      />
                      <p className="mt-3 text-sm text-slate-500">
                        No users found.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      {/* User */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                            {user.firstName?.[0]}
                            {user.lastName?.[0]}
                          </div>

                          <div>
                            <p className="font-medium text-slate-800">
                              {user.firstName} {user.lastName}
                            </p>
                            <p className="text-sm text-slate-500">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-5 py-4">
                        <RoleBadge role={user.role} />
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <StatusBadge status={user.status} />
                      </td>

                      {/* Created */}
                      <td className="px-5 py-4 text-sm text-slate-500">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : '—'}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditModal(user)}
                            title="Edit user"
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleToggleStatus(user)}
                            disabled={actionUserId === user.id}
                            title={
                              user.status === 'Active'
                                ? 'Deactivate user'
                                : 'Activate user'
                            }
                            className={`rounded-lg border p-2 transition disabled:opacity-50 ${
                              user.status === 'Active'
                                ? 'border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600'
                                : 'border-green-200 text-green-600 hover:bg-green-50'
                            }`}
                          >
                            {actionUserId === user.id ? (
                              <RefreshCw size={16} className="animate-spin" />
                            ) : (
                              <Power size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-8 w-full max-w-lg rounded-xl bg-white shadow-xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {editingUser ? 'Edit User' : 'Create User'}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {editingUser
                    ? 'Update user details and role.'
                    : 'Add a new user to IncidentHub.'}
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="text-slate-400 transition hover:text-slate-700 disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    First Name *
                  </label>

                  <input
                    required
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    placeholder="First name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Last Name *
                  </label>

                  <input
                    required
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    placeholder="Last name"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Email Address *
                </label>

                <input
                  required
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="user@company.com"
                  className={inputClass}
                />
              </div>

              {!editingUser && (
                <div>
                  <label className={labelClass}>
                    Password *
                  </label>

                  <input
                    required
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    minLength={8}
                    placeholder="Minimum 8 characters"
                    className={inputClass}
                  />

                  <p className="mt-1 text-xs text-slate-400">
                    Password must contain at least 8 characters.
                  </p>
                </div>
              )}

              <div>
                <label className={labelClass}>
                  Role *
                </label>

                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="Employee">Employee</option>
                  <option value="Support">Support</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {formError}
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? 'Saving...'
                    : editingUser
                      ? 'Save Changes'
                      : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  )
}

// Role badge
function RoleBadge({ role }) {
  const styles = {
    Admin: 'bg-purple-100 text-purple-700',
    Support: 'bg-amber-100 text-amber-700',
    Employee: 'bg-blue-100 text-blue-700',
  }

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
        styles[role] || 'bg-slate-100 text-slate-600'
      }`}
    >
      {role}
    </span>
  )
}

// Status badge
function StatusBadge({ status }) {
  const isActive = status === 'Active'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        isActive
          ? 'bg-green-100 text-green-700'
          : 'bg-slate-100 text-slate-600'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isActive ? 'bg-green-500' : 'bg-slate-400'
        }`}
      />
      {status}
    </span>
  )
}

// Statistics card
function StatCard({ title, value, icon: Icon, color }) {
  const colorStyles = {
    blue: 'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
    amber: 'bg-amber-50 text-amber-600',
    green: 'bg-green-50 text-green-600',
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div className={`rounded-lg p-2 ${colorStyles[color]}`}>
          <Icon size={20} />
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold text-slate-800">
        {value}
      </p>
    </div>
  )
}