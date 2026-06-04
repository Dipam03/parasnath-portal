import { useEffect, useState } from 'react'
import { fetchBookings, updatePaymentStatus, updateVerification, deleteBooking } from '../api/adminApi'

export default function Bookings() {
  const [bookings, setBookings] = useState([])
  const [filter, setFilter] = useState('')

  const load = () => fetchBookings().then((r) => r.success && setBookings(r.data))

  useEffect(() => { load() }, [])

  const togglePayment = async (id, current) => {
    await updatePaymentStatus(id, current === 'paid' ? 'pending' : 'paid')
    load()
  }

  const toggleVerified = async (id, current) => {
    await updateVerification(id, !current)
    load()
  }

  const remove = async (id) => {
    if (!confirm('Delete booking?')) return
    await deleteBooking(id)
    load()
  }

  const rows = bookings.filter((b) => {
    if (!filter) return true
    const s = filter.toLowerCase()
    return (b.personalDetails?.name || '').toLowerCase().includes(s) || (b.personalDetails?.phone || '').includes(s)
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Bookings</h1>
      <div className="mb-4 flex items-center gap-2">
        <input placeholder="Search name or phone" value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded border px-3 py-2" />
        <button onClick={load} className="rounded bg-slate-900 px-3 py-2 text-white">Refresh</button>
        <button onClick={() => {
          const csvRows = [
            ['Name','Phone','Date','Persons','Amount','PaymentStatus','Verified']
          ].concat(rows.map(b=>[
            '"'+(b.personalDetails?.name||'')+'"',
            '"'+(b.personalDetails?.phone||'')+'"',
            '"'+(new Date(b.createdAt).toISOString())+'"',
            '"'+(b.personalDetails?.persons||'')+'"',
            '"'+(b.paymentInfo?.amount||0)+'"',
            '"'+(b.paymentInfo?.status||'')+'"',
            '"'+(b.verification?.verified ? 'yes' : 'no')+'"',
          ]))
          const csv = csvRows.map(r=>r.join(',')).join('\n')
          const blob = new Blob([csv], { type: 'text/csv' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = 'bookings.csv'
          a.click()
          URL.revokeObjectURL(url)
        }} className="rounded bg-emerald-600 px-3 py-2 text-white">Export CSV</button>
      </div>
      <div className="overflow-x-auto rounded border bg-white p-2">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-slate-600 text-left">
              <th className="p-2">Name</th>
              <th className="p-2">Phone</th>
              <th className="p-2">Date</th>
              <th className="p-2">Persons</th>
              <th className="p-2">Amount</th>
              <th className="p-2">Payment</th>
              <th className="p-2">Verified</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b._id} className="border-t align-top">
                <td className="p-2">{b.personalDetails?.name}</td>
                <td className="p-2">{b.personalDetails?.phone}</td>
                <td className="p-2">{new Date(b.personalDetails?.travelDate || b.createdAt).toLocaleDateString()}</td>
                <td className="p-2">{b.personalDetails?.persons || '-'}</td>
                <td className="p-2">₹ {b.paymentInfo?.amount || 0}</td>
                <td className="p-2">{b.paymentInfo?.status}</td>
                <td className="p-2">{b.verification?.verified ? 'Yes' : 'No'}</td>
                <td className="p-2 space-x-2">
                  <button className="rounded bg-emerald-600 px-2 py-1 text-white" onClick={() => togglePayment(b._id, b.paymentInfo?.status)}>Toggle Pay</button>
                  <button className="rounded bg-blue-600 px-2 py-1 text-white" onClick={() => toggleVerified(b._id, b.verification?.verified)}>Toggle Verify</button>
                  <button className="rounded bg-rose-600 px-2 py-1 text-white" onClick={() => remove(b._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
