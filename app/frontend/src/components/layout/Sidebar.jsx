
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  ShieldAlert,
  LogOut,
} from 'lucide-react'

import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const navigation = [
  {
    label: 'Dashboard',
    icon: LayoutDashboard,
    path: '/',
  },
  {
    label: 'Incidents',
    icon: ClipboardList,
    path: '/incidents',
  },
  {
    label: 'Users',
    icon: Users,
    path: '/users',
    allowedRoles: ['Admin'],
  },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const visibleNavigation = navigation.filter((item) => {
    if (!item.allowedRoles) return true
    return item.allowedRoles.includes(user?.role)
  })

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="fixed left-0 top-0 z-30 flex h-screen w-64 flex-col border-r border-slate-800 bg-slate-950 text-white">

      <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
          <ShieldAlert size={23} />
        </div>

        <div>
          <h1 className="text-xl font-bold">IncidentHub</h1>
          <p className="text-xs text-slate-400">
            IT Operations Center
          </p>
        </div>
      </div>

      <div className="px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {visibleNavigation.map(({ label, icon: Icon, path }) => (
            <NavLink
              key={label}
              to={path}
              end={path === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto border-t border-slate-800 p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <LogOut size={19} />
          Sign out
        </button>
      </div>
    </aside>
  )
}
