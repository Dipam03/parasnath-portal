import { useEffect, useState } from 'react'
import { fetchBookings } from '../api/adminApi'

export default function Users() {
  const [users, setUsers] = useState([])
  const [filter, setFilter] = useState('')

  useEffect(()=>{
    fetchBookings().then((r)=>{
      if(!r.success) return
      const map = {}
      r.data.forEach(b=>{
        const p = b.personalDetails || {}
        const key = p.phone || p.email || b._id
        if(!map[key]) map[key] = { name: p.name, phone: p.phone, email: p.email, bookings: [] }
        map[key].bookings.push(b)
      })
      setUsers(Object.values(map))
    })
  },[])

  const rows = users.filter(u=>{
    if(!filter) return true
    const s = filter.toLowerCase()
    return (u.name||'').toLowerCase().includes(s) || (u.phone||'').includes(s) || (u.email||'').toLowerCase().includes(s)
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Users</h1>
      <div className="mb-4 flex items-center gap-2">
        <input placeholder="Search name, phone or email" value={filter} onChange={(e)=>setFilter(e.target.value)} className="rounded border px-3 py-2" />
      </div>
      <div className="overflow-x-auto rounded border bg-white p-2">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-slate-600 text-left">
              <th className="p-2">Name</th>
              <th className="p-2">Phone</th>
              <th className="p-2">Email</th>
              <th className="p-2">Bookings</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((u, idx)=> (
              <tr key={idx} className="border-t align-top">
                <td className="p-2">{u.name}</td>
                <td className="p-2">{u.phone}</td>
                <td className="p-2">{u.email}</td>
                <td className="p-2">{u.bookings.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
