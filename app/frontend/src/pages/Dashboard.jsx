
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Clock,
  CheckCircle,
  ClipboardList,
  Plus,
} from 'lucide-react'

import MainLayout from '../components/layout/MainLayout'
import StatCard from '../components/dashboard/StatCard'
import RecentIncidents from '../components/dashboard/RecentIncidents'
import { getIncidents } from '../services/incidentService'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()

  const [incidents, setIncidents] = useState([])

  useEffect(() => {
    const loadIncidents = async () => {
      try {
        const data = await getIncidents()
        setIncidents(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error('Failed to load dashboard incidents:', error)
        setIncidents([])
      }
    }

    loadIncidents()

    window.addEventListener('focus', loadIncidents)

    return () => {
      window.removeEventListener('focus', loadIncidents)
    }
  }, [])

  const safeIncidents = Array.isArray(incidents) ? incidents : []

  const total = safeIncidents.length

  const open = safeIncidents.filter(
    (i) => i.status === 'Open'
  ).length

  const inProgress = safeIncidents.filter(
    (i) => i.status === 'In Progress'
  ).length

  const resolved = safeIncidents.filter(
    (i) => i.status === 'Resolved' || i.status === 'Closed'
  ).length

  const critical = safeIncidents.filter(
    (i) => i.priority === 'Critical'
  ).length

  const isEmployee = user?.role === 'Employee'
  const isSupport = user?.role === 'Support'

  const statistics = [
    {
      title: isEmployee ? 'My Incidents' : 'Total Incidents',
      value: total,
      description: isEmployee
        ? 'Incidents you have reported'
        : 'All reported incidents',
      icon: ClipboardList,
      color: 'blue',
    },
    {
      title: 'Open Incidents',
      value: open,
      description: 'Waiting for investigation',
      icon: AlertCircle,
      color: 'red',
    },
    {
      title: 'In Progress',
      value: inProgress,
      description: 'Currently being handled',
      icon: Clock,
      color: 'amber',
    },
    isEmployee
      ? {
          title: 'Resolved / Closed',
          value: resolved,
          description: 'Your completed incidents',
          icon: CheckCircle,
          color: 'green',
        }
      : {
          title: 'Critical Incidents',
          value: critical,
          description: 'Require urgent attention',
          icon: AlertCircle,
          color: 'red',
        },
  ]

  const roleDescription = isEmployee
    ? 'Track the incidents you have reported.'
    : isSupport
      ? 'Monitor and manage IT incidents across the organization.'
      : 'Overview of your organization’s IT operations and incidents.'

  return (
    <MainLayout>
      <div className="space-y-6">

        {/* Page heading */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Dashboard
            </h1>

            <p className="text-slate-500 mt-1">
              Welcome back, {user?.firstName || 'User'}!
            </p>

            <p className="text-sm text-slate-500 mt-1">
              {roleDescription}
            </p>
          </div>

          <Link
            to="/incidents"
            className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium transition"
          >
            <Plus size={18} />
            Create Incident
          </Link>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {statistics.map((stat) => (
            <StatCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              description={stat.description}
              icon={stat.icon}
              color={stat.color}
            />
          ))}
        </div>

        {/* Recent incidents */}
        <RecentIncidents incidents={safeIncidents} />

      </div>
    </MainLayout>
  )
}
