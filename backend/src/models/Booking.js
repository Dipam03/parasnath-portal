const mongoose = require('mongoose')

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^PNR\d{16}$/, 'Booking code must be PNR followed by 16 digits'],
    },
    personalDetails: {
      name: { type: String, required: true, trim: true },
      phone: {
        type: String,
        required: true,
        trim: true,
        match: [/^\d{10}$/, 'Phone must be 10 digits'],
      },
      email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format'],
      },
      address: {
        type: String,
        required: true,
        trim: true,
      },
      passportPhotoPath: {
        type: String,
        required: true,
        trim: true,
      },
      trainType: {
        type: String,
        required: true,
        enum: ['reservation', 'general'],
      },
    },
    idInfo: {
      idType: {
        type: String,
        required: true,
        enum: ['Aadhaar', 'PAN', 'College ID'],
      },
      idNumber: { type: String, required: true, trim: true },
      filePath: { type: String, required: true, trim: true },
    },
    paymentInfo: {
      method: {
        type: String,
        required: true,
        enum: ['UPI', 'Cash'],
      },
      upiId: { type: String, trim: true, default: '' },
      amount: { type: Number, default: 0 },
      status: {
        type: String,
        enum: ['pending', 'paid', 'failed'],
        default: 'pending',
      },
      transactionId: { type: String, trim: true, default: '' },
    },
  },
  {
    timestamps: true,
  },
)

const Booking = mongoose.model('Booking', bookingSchema)

module.exports = Booking
