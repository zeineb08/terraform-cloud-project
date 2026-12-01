
import dotenv from 'dotenv'
import app from './app.js'
import { connectDB, sequelize } from './config/database.js'
import './models/index.js'

dotenv.config()

const PORT = process.env.PORT || 5000

const startServer = async () => {
  await connectDB()

  // Development only: create tables if they do not exist.
  await sequelize.sync()

  console.log('Database models synchronized successfully!')

  app.listen(PORT, '0.0.0.0', () => {
  console.log(`IncidentHub API running on port ${PORT}`)
})
}

startServer().catch((error) => {
  console.error('Server startup failed:', error)
  process.exit(1)
})
