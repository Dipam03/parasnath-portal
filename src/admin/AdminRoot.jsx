import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { useState, createContext, useContext } from 'react'
import Dashboard from './pages/Dashboard'
import Bookings from './pages/Bookings'
import Payments from './pages/Payments'
import Verification from './pages/Verification'
import Users from './pages/Users'
import Settings from './pages/Settings'
import Sidebar from './components/Sidebar'

const AdminAuthContext = createContext()

export function useAdminAuth() {
  return useContext(AdminAuthContext)
}

function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('admin_user'))
    } catch (e) {
      return null
    }
  })
  const login = ({ email, password }) => {
    // hardcoded credentials
    if (email === 'dipamg13@gmail.com' && password === '815881') {
      const u = { email }
      localStorage.setItem('admin_user', JSON.stringify(u))
      setUser(u)
      return { success: true }
    }
    return { success: false, message: 'Invalid credentials' }
  }
  const logout = () => {
    localStorage.removeItem('admin_user')
    setUser(null)
  }
  return <AdminAuthContext.Provider value={{ user, login, logout }}>{children}</AdminAuthContext.Provider>
}

function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login } = useAdminAuth()
  const navigate = useNavigate()

  const handle = (e) => {
    e.preventDefault()
    const res = login({ email, password })
    if (res.success) navigate('/admin/dashboard')
    else setError(res.message)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <form onSubmit={handle} className="w-full max-w-md rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-semibold">Admin Login</h2>
        {error && <div className="mb-2 text-sm text-red-600">{error}</div>}
        <label className="block mb-2 text-sm">Email</label>
        <input className="w-full mb-3 rounded border px-3 py-2" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label className="block mb-2 text-sm">Password</label>
        <input type="password" className="w-full mb-4 rounded border px-3 py-2" value={password} onChange={(e) => setPassword(e.target.value)} />
        <div className="flex items-center justify-between">
                    <button type="submit" className="rounded bg-slate-900 px-4 py-2 text-white">Sign in</button>
          <Link to="/" className="text-sm text-slate-600">Back to site</Link>
        </div>
      </form>
    </div>
  )
}

function ProtectedRoute({ children }) {
  const { user } = useAdminAuth()
  if (!user) return <Navigate to="/admin/login" replace />
  return children
}

export default function AdminRoot() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<AdminLogin />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="min-h-screen flex bg-slate-50">
                <Sidebar />
                <main className="flex-1 p-6">
                  <Routes>
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="bookings" element={<Bookings />} />
                    <Route path="payments" element={<Payments />} />
                    <Route path="verification" element={<Verification />} />
                    <Route path="users" element={<Users />} />
                    <Route path="settings" element={<Settings />} />
                    <Route path="" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </main>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </AdminAuthProvider>
  )
}
