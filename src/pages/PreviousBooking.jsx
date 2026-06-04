import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchPreviousBookingByPhone } from '../api/bookingApi'
import { downloadRailwayTicketPDF } from '../utils/ticketGenerator'

function displayValue(value, fallback = 'Not Provided') {
  return value ? String(value) : fallback
}

function getUploadUrl(filePath) {
  if (!filePath) return ''
  if (/^https?:\/\//i.test(filePath)) return filePath
  const cleaned = String(filePath).replace(/\\/g, '/').replace(/^\/+/, '')
  return `http://localhost:5000/${cleaned}`
}

function SectionCard({ title, children, className = '' }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
      <h2 className="text-base font-bold text-slate-900 md:text-lg">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function InfoRow({ label, value, valueClassName = '' }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 py-2 last:border-b-0">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`text-right text-sm font-semibold text-slate-800 ${valueClassName}`}>{value}</p>
    </div>
  )
}

function TicketCard({ booking }) {
  const [downloading, setDownloading] = useState(false)

  const bookingId = booking.bookingCode || booking._id
  const createdDate = booking.createdAt ? new Date(booking.createdAt) : new Date()
  const ticketDate = createdDate.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  })

  const isPaid = String(booking.paymentInfo?.status || '').toLowerCase() === 'paid'
  const verificationStatus = booking.verification?.verified ? 'Verified' : 'Pending'
  const paymentBadgeClass = isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
  const verificationBadgeClass = verificationStatus === 'Verified' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'

  const destination = booking.tripInfo?.destination || 'Parasnath'
  const persons = booking.tripInfo?.persons || '1'
  const packageType = booking.tripInfo?.packageType || booking.personalDetails?.trainType || 'Standard'
  const totalPrice = `Rs. ${booking.paymentInfo?.amount ?? 0}`
  const pickupLocation = booking.tripInfo?.pickupLocation || booking.personalDetails?.address || 'Pickup not assigned yet'
  const reportingTime = booking.tripInfo?.reportingTime || 'Will be shared by support team'
  const contactPerson = booking.tripInfo?.contactPerson || 'Not Assigned'

  const passportPhotoUrl = useMemo(
    () => getUploadUrl(booking.personalDetails?.passportPhotoPath),
    [booking.personalDetails?.passportPhotoPath],
  )

  const handleDownload = async () => {
    try {
      setDownloading(true)
      await downloadRailwayTicketPDF({
        passengerName: booking.personalDetails?.name || 'Not Provided',
        bookingId,
        trainType: booking.personalDetails?.trainType || 'general',
        journeyDate: ticketDate,
        phone: booking.personalDetails?.phone || '',
        email: booking.personalDetails?.email || '',
        address: booking.personalDetails?.address || '',
        destination,
        persons,
        packageType,
        totalPrice,
        paymentMethod: booking.paymentInfo?.method || 'Not Provided',
        paymentStatus: isPaid ? 'Paid' : 'Pending',
        transactionId: booking.paymentInfo?.transactionId || '',
        pickupLocation,
        reportingTime,
        contactPerson,
        verificationStatus,
        passportPhotoPath: booking.personalDetails?.passportPhotoPath || '',
      })
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xl md:p-8">
      <section className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white">
              <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-emerald-800 md:text-3xl">Booking Found</h2>
              <p className="mt-1 text-sm text-emerald-900">Here is your previously booked Parasnath ticket.</p>
            </div>
          </div>
          <div className="rounded-xl border border-emerald-300 bg-white/70 px-4 py-3 text-sm">
            <p className="text-xs uppercase tracking-wide text-emerald-700">Booking ID</p>
            <p className="mt-1 font-bold text-emerald-900">{bookingId}</p>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <SectionCard title="Customer Details">
          {passportPhotoUrl ? (
            <div className="mb-4 flex justify-center">
              <img src={passportPhotoUrl} alt="Passenger passport size" className="h-28 w-24 rounded-lg border border-slate-300 bg-white object-cover p-1" />
            </div>
          ) : null}
          <InfoRow label="Full Name" value={displayValue(booking.personalDetails?.name)} />
          <InfoRow label="Phone Number" value={displayValue(booking.personalDetails?.phone)} />
          <InfoRow label="Email" value={displayValue(booking.personalDetails?.email)} />
          <InfoRow label="Address" value={displayValue(booking.personalDetails?.address)} />
        </SectionCard>

        <SectionCard title="Trip Details">
          <InfoRow label="Destination" value={destination} />
          <InfoRow label="Travel Date" value={ticketDate} />
          <InfoRow label="Number Of Persons" value={persons} />
          <InfoRow label="Package Type" value={packageType} />
          <InfoRow label="Total Price" value={totalPrice} valueClassName="text-blue-700" />
        </SectionCard>

        <SectionCard title="Payment Info">
          <InfoRow label="Payment Method" value={displayValue(booking.paymentInfo?.method)} />
          <InfoRow label="Payment Status" value={<span className={`rounded-full px-3 py-1 text-xs font-bold ${paymentBadgeClass}`}>{isPaid ? 'Paid' : 'Pending'}</span>} />
          <InfoRow label="Transaction ID" value={displayValue(booking.paymentInfo?.transactionId, isPaid ? 'Awaiting ID' : 'Not Available')} />
        </SectionCard>

        <SectionCard title="Pickup / Address Info">
          <InfoRow label="Pickup Location" value={pickupLocation} />
          <InfoRow label="Reporting Time" value={reportingTime} />
          <InfoRow label="Contact Person" value={contactPerson} />
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_300px]">
        <SectionCard title="Verification Status">
          <InfoRow label="Status" value={<span className={`rounded-full px-3 py-1 text-xs font-bold ${verificationBadgeClass}`}>{verificationStatus}</span>} />
          <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
            {verificationStatus === 'Verified'
              ? 'Your booking is verified and ready for travel.'
              : 'Our team will contact you shortly.'}
          </p>
        </SectionCard>

        <SectionCard title="Download / Actions" className="bg-slate-50 text-center">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {downloading ? 'Preparing PDF...' : 'Download Ticket PDF'}
          </button>
          <p className="mt-3 text-xs text-slate-500">Downloaded PDF will match Success page style.</p>
        </SectionCard>
      </div>
    </div>
  )
}

function PreviousBooking() {
  const [phone, setPhone] = useState('')
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async () => {
    const trimmedPhone = phone.trim()
    if (!trimmedPhone) {
      setError('Please enter a mobile number')
      return
    }

    try {
      setLoading(true)
      setError('')
      setSearched(true)
      const data = await fetchPreviousBookingByPhone(trimmedPhone)
      setBookings(data)
    } catch (err) {
      setError(err.message || 'Failed to fetch bookings')
      setBookings([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-200 p-6 md:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-slate-900">Previous Bookings</h1>
          <Link to="/" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Go Home</Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 sm:flex-row">
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter mobile number"
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 outline-none focus:border-blue-500"
            />
            <button
              type="button"
              onClick={handleSearch}
              className="w-full rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-600 sm:w-auto"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
          {error ? <p className="mt-3 text-center text-sm text-rose-600">{error}</p> : null}
        </div>

        <div className="mt-6 space-y-5">
          {searched && !loading && bookings.length === 0 ? (
            <p className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-center text-slate-600 shadow-sm">No bookings found</p>
          ) : null}

          {bookings.map((booking) => (
            <TicketCard key={booking._id} booking={booking} />
          ))}
        </div>
      </div>
    </main>
  )
}

export default PreviousBooking
