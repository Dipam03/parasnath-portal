import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import QRCode from 'qrcode'
import { StepProgress } from '../components'
import { useFormData } from '../context'
import { downloadRailwayTicketPDF } from '../utils/ticketGenerator'

function createFallbackBookingId() {
  const digits = Array.from({ length: 16 }, () => Math.floor(Math.random() * 10)).join('')
  return `PNR${digits}`
}

function displayValue(value, fallback = 'Not Provided') {
  return value ? String(value) : fallback
}

function getUploadUrl(filePath) {
  if (!filePath) return ''
  if (/^https?:\/\//i.test(filePath)) return filePath
  const cleaned = String(filePath).replace(/\\/g, '/').replace(/^\/+/, '')
  return `http://localhost:5000/${cleaned}`
}

function SectionCard({ title, subtitle, children, className = '' }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
      <h2 className="text-base font-bold text-slate-900 md:text-lg">{title}</h2>
      {subtitle ? <p className="mt-1 text-xs text-slate-500">{subtitle}</p> : null}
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

function Success() {
  const { formData } = useFormData()
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState('')
  const [passportPhotoUrl, setPassportPhotoUrl] = useState('')

  const bookingId = useMemo(() => formData.bookingId || createFallbackBookingId(), [formData.bookingId])

  const ticketDate = useMemo(() => {
    const dateObj = formData.journeyDate
      ? new Date(formData.journeyDate)
      : formData.createdAt
        ? new Date(formData.createdAt)
        : new Date()

    return dateObj.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    })
  }, [formData.journeyDate, formData.createdAt])

  const paymentStatus = (formData.paymentStatus || 'Pending').toLowerCase()
  const isPaid = paymentStatus === 'paid' || paymentStatus === 'success'

  const totalPrice = formData.amount ? `Rs. ${formData.amount}` : 'Rs. 0'
  const persons = formData.personCount || formData.persons || '1'
  const destination = formData.destination || 'Parasnath'
  const packageType = formData.packageType || formData.trainType || 'Standard'
  const pickupLocation = formData.pickupLocation || formData.address || 'Pickup not assigned yet'
  const reportingTime = formData.reportingTime || 'Will be shared by support team'
  const contactPerson = formData.contactPerson || 'Not Assigned'
  const verificationStatus = formData.verificationStatus || (isPaid ? 'Verified' : 'Pending')

  const bookingPayload = useMemo(
    () => ({
      bookingId,
      name: formData.name || '',
      phone: formData.phone || '',
      email: formData.email || '',
      address: formData.address || '',
      destination,
      travelDate: ticketDate,
      persons,
      packageType,
      totalPrice,
      paymentMethod: formData.paymentMethod || '',
      paymentStatus: formData.paymentStatus || 'Pending',
      transactionId: formData.transactionId || '',
      pickupLocation,
      reportingTime,
      contactPerson,
      verificationStatus,
    }),
    [
      bookingId,
      formData.name,
      formData.phone,
      formData.email,
      formData.address,
      destination,
      ticketDate,
      persons,
      packageType,
      totalPrice,
      formData.paymentMethod,
      formData.paymentStatus,
      formData.transactionId,
      pickupLocation,
      reportingTime,
      contactPerson,
      verificationStatus,
    ],
  )

  useEffect(() => {
    let isMounted = true

    QRCode.toDataURL(JSON.stringify(bookingPayload), {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 220,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (isMounted) setQrCodeDataUrl(url)
      })
      .catch(() => {
        if (isMounted) setQrCodeDataUrl('')
      })

    return () => {
      isMounted = false
    }
  }, [bookingPayload])

  useEffect(() => {
    if (formData.passportPhotoPath) {
      setPassportPhotoUrl(getUploadUrl(formData.passportPhotoPath))
      return
    }

    if (formData.passportPhoto) {
      const objectUrl = URL.createObjectURL(formData.passportPhoto)
      setPassportPhotoUrl(objectUrl)
      return () => URL.revokeObjectURL(objectUrl)
    }

    setPassportPhotoUrl('')
    return undefined
  }, [formData.passportPhoto, formData.passportPhotoPath])

  const handleShare = async () => {
    if (!navigator.share) return

    try {
      await navigator.share({
        title: 'Parasnath Booking Ticket',
        text: `Booking Confirmed. Booking ID: ${bookingId}`,
      })
    } catch {
      // No-op
    }
  }

  const paymentBadgeClass = isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
  const verificationLower = verificationStatus.toLowerCase()
  const verificationBadgeClass = verificationLower === 'verified' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-200 p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <StepProgress currentStep={4} />

        <div className="mt-5 rounded-3xl border border-slate-200 bg-white p-4 shadow-xl md:p-8">
          <section className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-emerald-800 md:text-3xl">Booking Confirmed!</h1>
                  <p className="mt-1 text-sm text-emerald-900">Your Parasnath trip has been successfully booked.</p>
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
                  <img
                    src={passportPhotoUrl}
                    alt="Passenger passport size"
                    className="h-28 w-24 rounded-lg border border-slate-300 bg-white object-cover p-1"
                  />
                </div>
              ) : null}
              <InfoRow label="Full Name" value={displayValue(formData.name)} />
              <InfoRow label="Phone Number" value={displayValue(formData.phone)} />
              <InfoRow label="Email" value={displayValue(formData.email)} />
              <InfoRow label="Address" value={displayValue(formData.address)} />
            </SectionCard>

            <SectionCard title="Trip Details">
              <InfoRow label="Destination" value={destination} />
              <InfoRow label="Travel Date" value={ticketDate} />
              <InfoRow label="Number Of Persons" value={persons} />
              <InfoRow label="Package Type" value={packageType} />
              <InfoRow label="Total Price" value={totalPrice} valueClassName="text-blue-700" />
            </SectionCard>

            <SectionCard title="Payment Info">
              <InfoRow label="Payment Method" value={displayValue(formData.paymentMethod)} />
              <InfoRow label="Payment Status" value={<span className={`rounded-full px-3 py-1 text-xs font-bold ${paymentBadgeClass}`}>{isPaid ? 'Paid' : 'Pending'}</span>} />
              <InfoRow label="Transaction ID" value={displayValue(formData.transactionId, isPaid ? 'Awaiting ID' : 'Not Available')} />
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
                {verificationLower === 'verified'
                  ? 'Your booking is verified and ready for travel.'
                  : 'Our team will contact you shortly.'}
              </p>
            </SectionCard>

            <SectionCard title="Entry QR Code" className="bg-slate-50 text-center">
              {qrCodeDataUrl ? (
                <img src={qrCodeDataUrl} alt={`QR for booking ${bookingId}`} className="mx-auto h-52 w-52 rounded-xl border border-slate-300 bg-white p-2 shadow-sm" />
              ) : (
                <div className="mx-auto flex h-52 w-52 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-xs text-slate-500">
                  Generating QR...
                </div>
              )}
              <p className="mt-3 text-xs text-slate-500">Use this QR for entry verification and fast check-in.</p>
            </SectionCard>
          </div>

          <SectionCard title="Download / Actions" className="mt-4">
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600"
                onClick={() =>
                  downloadRailwayTicketPDF({
                    passengerName: formData.name,
                    bookingId,
                    trainType: packageType,
                    journeyDate: ticketDate,
                    phone: formData.phone,
                    email: formData.email,
                    address: formData.address,
                    destination,
                    persons,
                    packageType,
                    totalPrice,
                    paymentMethod: formData.paymentMethod,
                    paymentStatus: isPaid ? 'Paid' : 'Pending',
                    transactionId: formData.transactionId,
                    pickupLocation,
                    reportingTime,
                    contactPerson,
                    verificationStatus,
                    passportPhotoPath: formData.passportPhotoPath,
                  })
                }
              >
                Download Ticket (PDF)
              </button>
              <button type="button" className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100" onClick={() => window.print()}>
                Print
              </button>
              {navigator.share ? (
                <button type="button" className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100" onClick={handleShare}>
                  Share
                </button>
              ) : null}
              <Link to="/" className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
                Go Home
              </Link>
            </div>
          </SectionCard>

          <SectionCard title="Support" className="mt-4 bg-slate-50">
            <p className="text-sm text-slate-700">Helpline Number: +91 90000 12345</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <a href="https://wa.me/91**********" target="_blank" rel="noreferrer" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500">
                WhatsApp Support
              </a>
              <p className="text-sm text-slate-600">Contact us for any issue.</p>
            </div>
          </SectionCard>
        </div>
      </div>
    </main>
  )
}

export default Success
