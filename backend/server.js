const http = require('http')
const app = require('./src/app')

const DEFAULT_PORT = Number(process.env.PORT) || 3002

function startServer(port, attemptsLeft = 10) {
  const server = http.createServer(app)

  server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE' && attemptsLeft > 0) {
      const nextPort = port + 1
      console.warn(`[backend] Port ${port} in use, trying ${nextPort}...`) 
      setTimeout(() => startServer(nextPort, attemptsLeft - 1), 200)
    } else {
      console.error('[backend] Failed to start server:', err)
      process.exit(1)
    }
  })

  server.listen(port, () => {
    console.log(`[backend] NovelWriter Pro API listening on http://localhost:${port}`)
  })
}

startServer(DEFAULT_PORT)
