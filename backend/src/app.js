const express = require('express')
const cors = require('cors')
const path = require('path')

const app = express()

// Middlewares
app.use(cors())
app.use(express.json({ limit: '2mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, '..', 'public')))

// Routes
app.use('/api/files', require('./routes/files'))
app.use('/api/projects', require('./routes/projects'))
app.use('/api/ai', require('./routes/ai'))

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  console.error('[Server Error]', err)
  res.status(500).json({ error: 'Internal Server Error' })
})

module.exports = app
