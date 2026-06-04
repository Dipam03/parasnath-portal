const express = require('express')
const path = require('path')
const Booking = require('../models/Booking')
const upload = require('../middleware/upload')

const router = express.Router()

const toRelativeUploadPath = (filePath) =>
  path.relative(process.cwd(), filePath).replace(/\\/g, '/')

const generatePnrBookingCode = () => {
  let digits = ''
  for (let i = 0; i < 16; i++) {
    digits += Math.floor(Math.random() * 10)
  }
  return `PNR${digits}`
}

async function createUniqueBookingCode() {
  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = generatePnrBookingCode()
    const exists = await Booking.exists({ bookingCode: candidate })
    if (!exists) return candidate
  }
  throw new Error('Failed to generate unique booking code')
}

router.get('/', async (req, res, next) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 }).lean()
    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    })
  } catch (error) {
    console.error('[Backend][Booking] Failed to fetch booking history', error)
    return next(error)
  }
})

router.get('/:phone', async (req, res, next) => {
  try {
    const { phone } = req.params
    const normalizedPhone = String(phone || '').trim()

    const bookings = await Booking.find({ 'personalDetails.phone': normalizedPhone })
      .sort({ createdAt: -1 })
      .lean()

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    })
  } catch (error) {
    console.error('[Backend][Booking] Failed to fetch bookings by phone', error)
    return next(error)
  }
})

router.post('/upload-id', upload.single('idDocument'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'ID document file is required' })
    }

    const relativePath = toRelativeUploadPath(req.file.path)

    return res.status(201).json({
      success: true,
      message: 'ID document uploaded successfully',
      data: {
        filePath: relativePath,
        fileName: req.file.originalname,
      },
    })
  } catch (error) {
    if (error.message && error.message.includes('Only JPG')) {
      return res.status(400).json({ success: false, message: error.message })
    }
    return next(error)
  }
})

router.post(
  '/',
  upload.fields([
    { name: 'idDocument', maxCount: 1 },
    { name: 'passportPhoto', maxCount: 1 },
  ]),
  async (req, res, next) => {
  try {
    const idDocumentFile = req.files?.idDocument?.[0] || null
    const passportPhotoFile = req.files?.passportPhoto?.[0] || null

    console.log('[Backend][Booking] Incoming booking request', {
      bodyKeys: Object.keys(req.body || {}),
      hasIdDocumentFile: Boolean(idDocumentFile),
      idDocumentFileName: idDocumentFile?.originalname,
      hasPassportPhotoFile: Boolean(passportPhotoFile),
      passportPhotoFileName: passportPhotoFile?.originalname,
    })

    const {
      name,
      phone,
      email,
      address,
      trainType,
      idType,
      idNumber,
      paymentMethod,
      upiId,
      amount,
      paymentStatus,
      transactionId,
      idDocumentPath,
      passportPhotoPath,
    } = req.body

    const uploadedFilePath = idDocumentFile
      ? toRelativeUploadPath(idDocumentFile.path)
      : String(idDocumentPath || '').trim()

    if (!uploadedFilePath) {
      console.warn('[Backend][Booking] Missing idDocument in request (and idDocumentPath is empty)')
      return res.status(400).json({ success: false, message: 'ID document file is required' })
    }

    const uploadedPassportPhotoPath = passportPhotoFile
      ? toRelativeUploadPath(passportPhotoFile.path)
      : String(passportPhotoPath || '').trim()

    if (!uploadedPassportPhotoPath) {
      console.warn('[Backend][Booking] Missing passport photo in request')
      return res.status(400).json({ success: false, message: 'Passport size photo is required' })
    }

    const bookingCode = await createUniqueBookingCode()

    const bookingPayload = {
      bookingCode,
      personalDetails: { name, phone, email, address, passportPhotoPath: uploadedPassportPhotoPath, trainType },
      idInfo: { idType, idNumber, filePath: uploadedFilePath },
      paymentInfo: {
        method: paymentMethod,
        upiId: upiId || '',
        amount: Number(amount || 0),
        status: paymentStatus || 'pending',
        transactionId: transactionId || '',
      },
    }

    const booking = await Booking.create(bookingPayload)

    console.log('[Backend][Booking] Booking saved successfully', {
      bookingId: booking._id,
      bookingCode: booking.bookingCode,
    })

    return res.status(201).json({
      success: true,
      message: 'Booking saved successfully',
      data: booking,
    })
  } catch (error) {
    console.error('[Backend][Booking] Failed to create booking', error)

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking data',
        errors: Object.values(error.errors).map((item) => item.message),
      })
    }

    if (error.message && error.message.includes('Only JPG')) {
      return res.status(400).json({ success: false, message: error.message })
    }

    return next(error)
  }
})

module.exports = router
