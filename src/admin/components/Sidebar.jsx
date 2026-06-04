import { NavLink } from 'react-router-dom'
import { useAdminAuth } from '../AdminRoot'

const items = [
  { to: 'dashboard', label: 'Dashboard' },
  { to: 'bookings', label: 'Bookings' },
  { to: 'payments', label: 'Payments' },
  { to: 'verification', label: 'Verification' },
  { to: 'users', label: 'Users' },
  { to: 'settings', label: 'Settings' },
]

export default function Sidebar() {
  const { logout } = useAdminAuth()

  return (
    <aside className="w-64 border-r bg-white">
      <div className="p-4 border-b">
        <h3 className="text-lg font-bold">Parasnath Admin</h3>
      </div>
      <nav className="p-4 space-y-1">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            className={({ isActive }) =>
              `block rounded px-3 py-2 text-sm ${isActive ? 'bg-slate-100 font-semibold' : 'text-slate-700'}`
            }
          >
            {it.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 mt-auto border-t">
        <button onClick={logout} className="w-full rounded bg-rose-600 px-3 py-2 text-white">Logout</button>
      </div>
    </aside>
  )
}
