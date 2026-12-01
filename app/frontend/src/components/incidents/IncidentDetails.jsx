
import { X } from 'lucide-react'
import StatusBadge from './StatusBadge'
import PriorityBadge from './PriorityBadge'

export default function IncidentDetails({ incident, onClose, onEdit }) {
  if (!incident) return null

  const fields = [
    ['Category', incident.category],
    ['Assigned engineer', incident.assignee || 'Unassigned'],
    ['Affected resource', incident.resourceType || 'Other'],
    ['Resource identifier', incident.resourceId || 'Not specified'],
    ['Created', new Date(incident.createdAt).toLocaleString()],
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-xl rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b p-5">
          <div>
            <p className="text-xs font-semibold text-blue-600">{incident.id}</p>
            <h2 className="mt-1 text-lg font-bold text-slate-800">Incident Details</h2>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X size={21} />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <div>
            <h3 className="text-xl font-semibold text-slate-800">{incident.title}</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
              {incident.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <StatusBadge status={incident.status} />
            <PriorityBadge priority={incident.priority} />
          </div>

          <div className="grid grid-cols-2 gap-4 border-t pt-5">
            {fields.map(([label, value]) => (
              <div key={label}>
                <p className="text-xs text-slate-400">{label}</p>
                <p className="mt-1 break-words text-sm font-medium text-slate-700">{value}</p>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 border-t pt-5">
            <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm text-slate-600">
              Close
            </button>
            <button onClick={() => onEdit(incident)} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
              Edit Incident
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
