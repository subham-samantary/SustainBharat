import './config/env.js'
import app from './app.js'
import { connectDatabase } from './config/database.js'

const port = Number(process.env.PORT || 5000)

async function start() {
  await connectDatabase()
  app.listen(port, () => {
    console.log(`SUSTAIN ODISHA API listening on http://localhost:${port}`)
  })
}

start().catch(error => {
  console.error('API startup failed:', error)
  process.exit(1)
})
