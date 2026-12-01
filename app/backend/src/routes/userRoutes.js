
import express from 'express'

import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserStatus,
} from '../controllers/userController.js'

import { protect } from '../middleware/authMiddleware.js'
import { authorize } from '../middleware/roleMiddleware.js'

const router = express.Router()

// All user management routes require authentication and Admin role.
router.use(protect)
router.use(authorize('Admin'))

// Get all users
router.get('/', getUsers)

// Create a user
router.post('/', createUser)

// Get a user by ID
router.get('/:id', getUserById)

// Update user details, role, or status
router.put('/:id', updateUser)

// Activate or deactivate a user
router.patch('/:id/status', updateUserStatus)

export default router
