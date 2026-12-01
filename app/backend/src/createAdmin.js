
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import { connectDB, sequelize } from './config/database.js'
import User from './models/User.js'

dotenv.config()

const createAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
    const password = process.env.ADMIN_PASSWORD
    const firstName = process.env.ADMIN_FIRST_NAME
    const lastName = process.env.ADMIN_LAST_NAME

    if (!email || !password || !firstName || !lastName) {
      throw new Error('Missing Admin environment variables.')
    }

    await connectDB()

    const existingUser = await User.findOne({ where: { email } })

    if (existingUser) {
      console.log('An account with this email already exists.')
      return
    }

    const passwordHash = await bcrypt.hash(password, 12)

    try {
      await User.create({
        firstName,
        lastName,
        email,
        passwordHash,
        role: 'Admin',
        status: 'Active',
      })

      console.log(`Admin account created successfully: ${email}`)
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        console.log('Admin account already exists.')
        return
      }

      throw error
    }
  } catch (error) {
    console.error('Admin initialization failed:', error.message)
    process.exitCode = 1
  } finally {
    await sequelize.close()
  }
}

createAdmin()
