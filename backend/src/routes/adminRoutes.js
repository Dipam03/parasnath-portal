const express = require('express')
const Booking = require('../models/Booking')

const router = express.Router()

// GET /api/admin/bookings - list all bookings
router.get('/bookings', async (req, res, next) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 }).lean()
    return res.status(200).json({ success: true, count: bookings.length, data: bookings })
  } catch (error) {
    return next(error)
  }
})

// GET /api/admin/stats - basic stats: total bookings, total revenue, total users (unique phones)
router.get('/stats', async (req, res, next) => {
  try {
    const bookings = await Booking.find().lean()
    const totalBookings = bookings.length
    const totalRevenue = bookings.reduce((s, b) => s + (b.paymentInfo?.amount || 0), 0)
    const uniquePhones = new Set(bookings.map((b) => b.personalDetails?.phone)).size

    return res.status(200).json({ success: true, data: { totalBookings, totalRevenue, totalUsers: uniquePhones } })
  } catch (error) {
    return next(error)
  }
})

// PUT /api/admin/bookings/:id/payment - update payment status
router.put('/bookings/:id/payment', async (req, res, next) => {
  try {
    const { id } = req.params
    const { status } = req.body
    const booking = await Booking.findById(id)
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' })
    booking.paymentInfo.status = status
    await booking.save()
    return res.status(200).json({ success: true, data: booking })
  } catch (error) {
    return next(error)
  }
})

// PUT /api/admin/bookings/:id/verification - toggle verification flag (store under paymentInfo.verified)
router.put('/bookings/:id/verification', async (req, res, next) => {
  try {
    const { id } = req.params
    const { verified } = req.body
    const booking = await Booking.findById(id)
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' })
    booking.verification = booking.verification || {}
    booking.verification.verified = Boolean(verified)
    await booking.save()
    return res.status(200).json({ success: true, data: booking })
  } catch (error) {
    return next(error)
  }
})

// DELETE /api/admin/bookings/:id - delete booking
router.delete('/bookings/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    const booking = await Booking.findByIdAndDelete(id)
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' })
    return res.status(200).json({ success: true, message: 'Booking deleted' })
  } catch (error) {
    return next(error)
  }
})

module.exports = router
