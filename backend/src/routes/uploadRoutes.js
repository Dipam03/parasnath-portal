const express = require('express')
const router = express.Router()
const multer = require('multer')
const fs = require('fs')

// ensure uploads folder exists
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads')
}

// multer config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname)
  },
})

const upload = multer({ storage })

// upload route
router.post('/upload', upload.single('file'), (req, res) => {
  console.log('[Backend][Upload] Upload request received', {
    hasFile: Boolean(req.file),
    fileName: req.file?.originalname,
  })

  if (!req.file) {
    console.warn('[Backend][Upload] No file uploaded')
    return res.status(400).json({ error: 'No file uploaded' })
  }

  console.log('[Backend][Upload] File uploaded successfully', { filePath: req.file.path })
  return res.json({
    success: true,
    filePath: req.file.path,
  })
})

module.exports = router
