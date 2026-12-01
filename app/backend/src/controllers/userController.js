
import bcrypt from 'bcryptjs'
import { User } from '../models/index.js'

// ========================================
// GET ALL USERS
// Admin only
// ========================================
export const getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: [
        'id',
        'firstName',
        'lastName',
        'email',
        'role',
        'status',
        'createdAt',
      ],
      order: [['createdAt', 'DESC']],
    })

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve users.',
    })
  }
}

// ========================================
// GET USER BY ID
// Admin only
// ========================================
export const getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: [
        'id',
        'firstName',
        'lastName',
        'email',
        'role',
        'status',
        'createdAt',
      ],
    })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      })
    }

    return res.status(200).json({
      success: true,
      user,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve user.',
    })
  }
}

// ========================================
// CREATE USER
// Admin only
// ========================================
export const createUser = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      role,
    } = req.body

    if (!firstName || !lastName || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'First name, last name, email, password, and role are required.',
      })
    }

    const allowedRoles = ['Employee', 'Support', 'Admin']

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user role.',
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must contain at least 8 characters.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({
      where: { email: normalizedEmail },
    })

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists.',
      })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      passwordHash,
      role,
      status: 'Active',
    })

    return res.status(201).json({
      success: true,
      message: 'User created successfully.',
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    })
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create user.',
    })
  }
}

// ========================================
// UPDATE USER
// Admin only
// ========================================
export const updateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      })
    }

    const { firstName, lastName, email, role, status } = req.body

    if (role !== undefined) {
      const allowedRoles = ['Employee', 'Support', 'Admin']

      if (!allowedRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid user role.',
        })
      }
    }

    if (status !== undefined && !['Active', 'Inactive'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user status.',
      })
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase()

      const existingUser = await User.findOne({
        where: { email: normalizedEmail },
      })

      if (existingUser && existingUser.id !== user.id) {
        return res.status(409).json({
          success: false,
          message: 'This email is already used by another account.',
        })
      }

      user.email = normalizedEmail
    }

    if (firstName !== undefined) user.firstName = firstName.trim()
    if (lastName !== undefined) user.lastName = lastName.trim()
    if (role !== undefined) user.role = role
    if (status !== undefined) user.status = status

    await user.save()

    return res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    })
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'This email is already used by another account.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update user.',
    })
  }
}

// ========================================
// UPDATE USER STATUS
// Admin only
// ========================================
export const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body

    if (!['Active', 'Inactive'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Active or Inactive.',
      })
    }

    const user = await User.findByPk(req.params.id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      })
    }

    user.status = status
    await user.save()

    return res.status(200).json({
      success: true,
      message: `User account ${status.toLowerCase()} successfully.`,
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update user status.',
    })
  }
}
