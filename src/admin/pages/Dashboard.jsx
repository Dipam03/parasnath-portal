import { useEffect, useState } from 'react'
import { fetchStats, fetchBookings } from '../api/adminApi'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])

  useEffect(() => {
    fetchStats().then((r) => r.success && setStats(r.data))
    fetchBookings().then((r) => r.success && setRecent(r.data.slice(0, 8)))
  }, [])

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Dashboard Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="rounded-lg border bg-white p-4 shadow"> 
          <p className="text-sm text-slate-500">Total Bookings</p>
          <p className="text-xl font-semibold">{stats ? stats.totalBookings : '—'}</p>
        </div>
        <div className="rounded-lg border bg-white p-4 shadow">
          <p className="text-sm text-slate-500">Total Users</p>
          <p className="text-xl font-semibold">{stats ? stats.totalUsers : '—'}</p>
        </div>
        <div className="rounded-lg border bg-white p-4 shadow">
          <p className="text-sm text-slate-500">Total Revenue</p>
          <p className="text-xl font-semibold">{stats ? `₹ ${stats.totalRevenue}` : '—'}</p>
        </div>
      </div>

      <div className="rounded-lg border bg-white p-4 shadow">
        <h2 className="font-semibold mb-2">Recent Bookings</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-slate-600">
                <th className="p-2">Name</th>
                <th className="p-2">Phone</th>
                <th className="p-2">Date</th>
                <th className="p-2">Amount</th>
                <th className="p-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((b) => (
                <tr key={b._id} className="border-t">
                  <td className="p-2">{b.personalDetails?.name}</td>
                  <td className="p-2">{b.personalDetails?.phone}</td>
                  <td className="p-2">{new Date(b.createdAt).toLocaleString()}</td>
                  <td className="p-2">₹ {b.paymentInfo?.amount || 0}</td>
                  <td className="p-2">{b.paymentInfo?.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
