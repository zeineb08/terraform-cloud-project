
import express from 'express'
import cors from 'cors'

import authRoutes from './routes/authRoutes.js'
import incidentRoutes from './routes/incidentRoutes.js'
import userRoutes from './routes/userRoutes.js'


const app = express()

app.use(cors())
app.use(express.json())

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'IncidentHub API is running!',
  })
})

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/incidents', incidentRoutes)
app.use('/api/users', userRoutes)

export default app
