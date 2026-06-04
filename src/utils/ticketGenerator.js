import jsPDF from 'jspdf'
import QRCode from 'qrcode'

function hashToUint32(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function createSquareBarcodeCanvas({ value, width = 520, height = 130, margin = 10 }) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas not supported')

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)

  const barsAreaTop = margin
  const barsAreaBottom = height - 28
  const blockW = 3
  const blockH = 14
  const blocksX = Math.floor((width - margin * 2) / blockW)
  const rows = Math.max(3, Math.floor((barsAreaBottom - barsAreaTop) / blockH))

  const seedBase = hashToUint32(String(value || ''))
  const rnd = mulberry32(seedBase)

  ctx.fillStyle = '#111827'

  for (let xi = 0; xi < blocksX; xi++) {
    const colBias = rnd()

    for (let yi = 0; yi < rows; yi++) {
      const r = rnd()
      const on = r > 0.42 + colBias * 0.25 - yi * 0.01
      if (!on) continue

      const x = margin + xi * blockW
      const y = barsAreaTop + yi * blockH
      ctx.fillRect(x, y, blockW, blockH)
    }
  }

  ctx.fillStyle = '#111827'
  ctx.font = 'bold 16px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(String(value || ''), width / 2, height - 10)

  return canvas
}

export function getTicketBarcodeDataUrl(value, options = {}) {
  const randomDigits = Array.from({ length: 16 }, () => Math.floor(Math.random() * 10)).join('')
  const ticketValue = String(value || '').trim() || `PNR${randomDigits}`
  const canvas = createSquareBarcodeCanvas({ value: ticketValue, ...options })
  return canvas.toDataURL('image/png')
}

function drawInfoCard(doc, { x, y, w, h, title, rows }) {
  doc.setDrawColor(226, 232, 240)
  doc.setFillColor(255, 255, 255)
  doc.roundedRect(x, y, w, h, 10, 10, 'FD')

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text(title, x + 14, y + 18)

  let rowY = y + 34
  rows.forEach((row, idx) => {
    doc.setDrawColor(241, 245, 249)
    if (idx > 0) {
      doc.line(x + 14, rowY - 8, x + w - 14, rowY - 8)
    }

    doc.setTextColor(100, 116, 139)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    doc.text(String(row.label).toUpperCase(), x + 14, rowY)

    doc.setTextColor(30, 41, 59)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text(String(row.value), x + w - 14, rowY, { align: 'right' })

    rowY += 20
  })
}

async function getQrImageData(payload, ticketValue) {
  try {
    return await QRCode.toDataURL(JSON.stringify(payload), {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 280,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
  } catch {
    return getTicketBarcodeDataUrl(ticketValue, { width: 320, height: 120 })
  }
}

function getUploadUrl(filePath) {
  if (!filePath) return ''
  if (/^https?:\/\//i.test(filePath)) return filePath
  const cleaned = String(filePath).replace(/\\/g, '/').replace(/^\/+/, '')
  return `http://localhost:5000/${cleaned}`
}

export async function downloadRailwayTicketPDF(data) {
  const {
    passengerName,
    bookingId,
    trainType,
    journeyDate,
    phone,
    email,
    address,
    destination,
    persons,
    packageType,
    totalPrice,
    paymentMethod,
    paymentStatus,
    transactionId,
    pickupLocation,
    reportingTime,
    contactPerson,
    verificationStatus,
    passportPhotoPath,
  } = data || {}

  const randomDigits = Array.from({ length: 16 }, () => Math.floor(Math.random() * 10)).join('')
  const ticketValue = String(bookingId || '').trim() || `PNR${randomDigits}`
  const paid = String(paymentStatus || '').toLowerCase()
  const isPaid = paid === 'paid' || paid === 'success'
  const verification = verificationStatus || (isPaid ? 'Verified' : 'Pending')

  const payload = {
    bookingId: ticketValue,
    name: passengerName || '',
    phone: phone || '',
    email: email || '',
    address: address || '',
    destination: destination || 'Parasnath',
    travelDate: journeyDate || '-',
    persons: persons || '1',
    packageType: packageType || trainType || 'Standard',
    totalPrice: totalPrice || 'Rs. 0',
    paymentMethod: paymentMethod || '',
    paymentStatus: paymentStatus || 'Pending',
    transactionId: transactionId || '',
    pickupLocation: pickupLocation || '',
    reportingTime: reportingTime || '',
    contactPerson: contactPerson || '',
    verificationStatus: verification,
  }

  const qrImageData = await getQrImageData(payload, ticketValue)
  const passportPhotoUrl = getUploadUrl(passportPhotoPath)

  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()

  doc.setFillColor(242, 248, 255)
  doc.rect(0, 0, pageWidth, 842, 'F')

  doc.setDrawColor(186, 230, 253)
  doc.setFillColor(255, 255, 255)
  doc.roundedRect(24, 24, pageWidth - 48, 794, 16, 16, 'FD')

  doc.setFillColor(232, 254, 245)
  doc.setDrawColor(16, 185, 129)
  doc.roundedRect(42, 42, pageWidth - 84, 88, 12, 12, 'FD')

  doc.setFillColor(16, 185, 129)
  doc.circle(72, 86, 20, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.text('OK', 72, 92, { align: 'center' })

  doc.setTextColor(4, 120, 87)
  doc.setFontSize(24)
  doc.text('Booking Confirmed!', 104, 80)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.text('Your Parasnath trip has been successfully booked.', 104, 98)

  doc.setDrawColor(147, 197, 253)
  doc.setFillColor(239, 246, 255)
  doc.roundedRect(pageWidth - 200, 58, 140, 50, 10, 10, 'FD')
  doc.setTextColor(30, 64, 175)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.text('BOOKING ID', pageWidth - 186, 76)
  doc.setFontSize(11)
  doc.text(ticketValue, pageWidth - 186, 92)

  const leftX = 42
  const rightX = pageWidth / 2 + 6
  const cardW = pageWidth / 2 - 54

  drawInfoCard(doc, {
    x: leftX,
    y: 150,
    w: cardW,
    h: 190,
    title: 'Customer Details',
    rows: [
      { label: 'Full Name', value: passengerName || 'Not Provided' },
      { label: 'Phone Number', value: phone || 'Not Provided' },
      { label: 'Email', value: email || 'Not Provided' },
      { label: 'Address', value: address || 'Not Provided' },
    ],
  })

  if (passportPhotoUrl) {
    try {
      doc.setDrawColor(148, 163, 184)
      doc.setFillColor(255, 255, 255)
      doc.roundedRect(leftX + cardW - 90, 160, 72, 90, 6, 6, 'FD')
      doc.addImage(passportPhotoUrl, 'JPEG', leftX + cardW - 86, 164, 64, 82)
    } catch {
      // Ignore invalid image format/path in PDF rendering.
    }
  }

  drawInfoCard(doc, {
    x: rightX,
    y: 150,
    w: cardW,
    h: 190,
    title: 'Trip Details',
    rows: [
      { label: 'Destination', value: destination || 'Parasnath' },
      { label: 'Travel Date', value: journeyDate || '-' },
      { label: 'Number Of Persons', value: persons || '1' },
      { label: 'Package Type', value: packageType || trainType || 'Standard' },
    ],
  })

  drawInfoCard(doc, {
    x: leftX,
    y: 352,
    w: cardW,
    h: 110,
    title: 'Payment Info',
    rows: [
      { label: 'Payment Method', value: paymentMethod || 'Not Provided' },
      { label: 'Payment Status', value: isPaid ? 'Paid' : 'Pending' },
      { label: 'Transaction ID', value: transactionId || 'Not Available' },
    ],
  })

  drawInfoCard(doc, {
    x: rightX,
    y: 352,
    w: cardW,
    h: 110,
    title: 'Pickup / Address Info',
    rows: [
      { label: 'Pickup Location', value: pickupLocation || 'Pickup not assigned yet' },
      { label: 'Reporting Time', value: reportingTime || 'Will be shared by support team' },
      { label: 'Contact Person', value: contactPerson || 'Not Assigned' },
    ],
  })

  drawInfoCard(doc, {
    x: leftX,
    y: 474,
    w: cardW,
    h: 130,
    title: 'Verification Status',
    rows: [
      { label: 'Status', value: verification },
      {
        label: 'Message',
        value:
          String(verification).toLowerCase() === 'verified'
            ? 'Your booking is verified and ready for travel.'
            : 'Our team will contact you shortly.',
      },
      { label: 'Total Price', value: totalPrice || 'Rs. 0' },
    ],
  })

  doc.setDrawColor(191, 219, 254)
  doc.setFillColor(239, 246, 255)
  doc.roundedRect(rightX, 474, cardW, 250, 10, 10, 'FD')
  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text('Entry QR Code', rightX + 14, 494)

  doc.addImage(qrImageData, 'PNG', rightX + (cardW - 170) / 2, 506, 170, 170)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(100, 116, 139)
  doc.text('Use this QR for entry verification and fast check-in.', rightX + cardW / 2, 694, { align: 'center' })

  doc.setDrawColor(251, 191, 36)
  doc.setFillColor(255, 251, 235)
  doc.roundedRect(42, 736, pageWidth - 84, 72, 10, 10, 'FD')
  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text('Support', 56, 756)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(51, 65, 85)
  doc.text('Helpline Number: +91 90000 12345', 56, 775)
  doc.text('WhatsApp: wa.me/919000012345', 56, 790)
  doc.text('Contact us for any issue.', 56, 804)

  doc.save(`Parasnath-Rail-Ticket-${ticketValue}.pdf`)
}
