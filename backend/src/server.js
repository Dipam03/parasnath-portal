const express = require('express')
const cors = require('cors')
const morgan = require('morgan')
const dotenv = require('dotenv')
const connectDB = require('./config/db')
const uploadRoutes = require('./routes/uploadRoutes')
const bookingRoutes = require('./routes/bookingRoutes')
const adminRoutes = require('./routes/adminRoutes')

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(morgan('dev'))

app.use((req, res, next) => {
  console.log('[Backend] Incoming request', {
    method: req.method,
    path: req.originalUrl,
  })
  next()
})

// serve uploads folder
app.use('/uploads', express.static('uploads'))

// connect routes
app.use('/api', uploadRoutes)
app.use('/api/booking', bookingRoutes)
app.use('/api/admin', adminRoutes)

// test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'API working' })
})

app.use((req, res) => {
  return res.status(404).json({ error: 'Route not found' })
})

app.use((err, req, res, next) => {
  console.error('[Backend] Request failed', {
    method: req.method,
    path: req.originalUrl,
    message: err.message,
  })
  return res.status(500).json({
    success: false,
    message: err.message || 'Internal server error',
  })
})

// start server
const PORT = 5000

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
  })
  .catch((error) => {
    console.error('[Backend] Failed to start server', error)
    process.exit(1)
  })
