
import { Link } from 'react-router-dom'
import StatusBadge from '../incidents/StatusBadge'
import PriorityBadge from '../incidents/PriorityBadge'

export default function RecentIncidents({ incidents = [] }) {
  const recentIncidents = [...incidents]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)

  return (
    <div className="bg-white border border-slate-200 rounded-xl">
      <div className="flex items-center justify-between p-5 border-b border-slate-200">
        <div>
          <h2 className="font-semibold text-slate-800">
            Recent Incidents
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Latest reported incidents
          </p>
        </div>

        <Link
          to="/incidents"
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          View all
        </Link>
      </div>

      {recentIncidents.length === 0 ? (
        <div className="p-8 text-center text-slate-500">
          No incidents have been reported yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">Incident</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Priority</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Assignee</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {recentIncidents.map((incident) => (
                <tr key={incident.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-800">
                      {incident.title}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {incident.id}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {incident.category}
                  </td>

                  <td className="px-5 py-4">
                    <PriorityBadge priority={incident.priority} />
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={incident.status} />
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {incident.assignee || 'Unassigned'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
