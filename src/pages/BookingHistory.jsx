import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchBookingHistory } from '../api/bookingApi'

function BookingHistory() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const data = await fetchBookingHistory()
        setBookings(data)
      } catch (err) {
        setError(err.message || 'Failed to load booking history')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-emerald-50 p-6 md:p-8">
      <div className="mx-auto max-w-6xl rounded-2xl border border-slate-200 bg-white p-6 shadow-lg md:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-slate-900">Booking History</h1>
          <Link to="/" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">Back Home</Link>
        </div>

        {loading ? <p className="text-slate-600">Loading bookings...</p> : null}
        {error ? <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}

        {!loading && !error ? (
          <div className="overflow-x-auto">
            <table className="min-w-full border border-slate-200 text-sm">
              <thead className="bg-slate-100 text-left">
                <tr>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Phone</th>
                  <th className="px-3 py-2">Train</th>
                  <th className="px-3 py-2">ID Type</th>
                  <th className="px-3 py-2">Payment</th>
                  <th className="px-3 py-2">Amount</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 ? (
                  <tr><td colSpan="7" className="px-3 py-3 text-slate-500">No bookings found.</td></tr>
                ) : (
                  bookings.map((booking) => (
                    <tr key={booking._id} className="border-t border-slate-200">
                      <td className="px-3 py-2">{new Date(booking.createdAt).toLocaleString()}</td>
                      <td className="px-3 py-2">{booking.personalDetails?.name}</td>
                      <td className="px-3 py-2">{booking.personalDetails?.phone}</td>
                      <td className="px-3 py-2">{booking.personalDetails?.trainType}</td>
                      <td className="px-3 py-2">{booking.idInfo?.idType}</td>
                      <td className="px-3 py-2">{booking.paymentInfo?.method}</td>
                      <td className="px-3 py-2">INR {booking.paymentInfo?.amount ?? 0}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </main>
  )
}

export default BookingHistory
