
import { useState } from 'react'
import { X } from 'lucide-react'

const emptyForm = {
  title: '',
  description: '',
  category: 'IT Support',
  priority: 'Medium',
  resourceType: 'Other',
  resourceId: '',
}

export default function IncidentForm({ incident, onSubmit, onClose }) {
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    ...(incident || {}),
  }))

  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!form.title.trim() || !form.description.trim()) return

    setSubmitting(true)

    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        priority: form.priority,
        resourceType: form.resourceType,
        resourceId: form.resourceId.trim(),
      })
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  const labelClass = 'text-sm font-medium text-slate-700'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
      <div className="my-8 w-full max-w-2xl rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              {incident ? 'Edit Incident' : 'Create Incident'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter the incident information below.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <div>
            <label className={labelClass}>Incident title *</label>
            <input
              required
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Describe the issue briefly"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Description *</label>
            <textarea
              required
              rows={4}
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Explain what happened..."
              className={inputClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Category</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className={inputClass}
              >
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

            <div>
              <label className={labelClass}>Priority</label>
              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className={inputClass}
              >
                {['Low', 'Medium', 'High', 'Critical'].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Affected resource</label>
              <select
                name="resourceType"
                value={form.resourceType}
                onChange={handleChange}
                className={inputClass}
              >
                {['Other', 'EC2', 'ALB', 'RDS', 'Application', 'Network'].map(
                  (item) => (
                    <option key={item}>{item}</option>
                  )
                )}
              </select>
            </div>

            <div>
              <label className={labelClass}>Resource identifier</label>
              <input
                name="resourceId"
                value={form.resourceId}
                onChange={handleChange}
                placeholder="Optional resource ID"
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? 'Saving...'
                : incident
                  ? 'Save Changes'
                  : 'Create Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
