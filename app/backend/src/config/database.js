
import { Sequelize } from 'sequelize'
import dotenv from 'dotenv'

dotenv.config()

export const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false,

    dialectOptions: {
      allowPublicKeyRetrieval: true,
    },
  }
)

export const connectDB = async () => {
  try {
    await sequelize.authenticate()
    console.log('MySQL database connected successfully!')
  } catch (error) {
    console.error('Database connection failed:', error.message)
    process.exit(1)
  }
}
