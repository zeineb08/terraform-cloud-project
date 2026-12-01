
import { Incident, User } from '../models/index.js'

// ========================================
// CREATE INCIDENT
// ========================================
export const createIncident = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      resourceType,
      resourceId,
    } = req.body

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, and category are required.',
      })
    }

    const incident = await Incident.create({
      incidentNumber: `INC-${Date.now()}`,
      title,
      description,
      category,
      priority: priority || 'Medium',
      status: 'Open',
      reporterId: req.user.id,
      resourceType: resourceType || 'Other',
      resourceId: resourceId || null,
    })

    return res.status(201).json({
      success: true,
      message: 'Incident created successfully.',
      incident,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// ========================================
// GET ALL INCIDENTS
// ========================================
export const getIncidents = async (req, res) => {
  try {
    const where = {}

    // Employees can only see their own incidents.
    // Support and Admin can see all incidents.
    if (req.user.role === 'Employee') {
      where.reporterId = req.user.id
    }

    // Optional filters
    if (req.query.status) {
      where.status = req.query.status
    }

    if (req.query.priority) {
      where.priority = req.query.priority
    }

    if (req.query.category) {
      where.category = req.query.category
    }

    const incidents = await Incident.findAll({
      where,
      include: [
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
        {
          model: User,
          as: 'assignee',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
      ],
      order: [['createdAt', 'DESC']],
    })

    return res.status(200).json({
      success: true,
      count: incidents.length,
      incidents,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// ========================================
// GET INCIDENT BY ID
// ========================================
export const getIncidentById = async (req, res) => {
  try {
    const incident = await Incident.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
        {
          model: User,
          as: 'assignee',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
      ],
    })

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found.',
      })
    }

    // Employees may only access incidents they reported.
    if (
      req.user.role === 'Employee' &&
      incident.reporterId !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not allowed to access this incident.',
      })
    }

    return res.status(200).json({
      success: true,
      incident,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// ========================================
// UPDATE INCIDENT DETAILS
// Support and Admin only
// ========================================
export const updateIncident = async (req, res) => {
  try {
    const incident = await Incident.findByPk(req.params.id)

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found.',
      })
    }

    const allowedFields = [
      'title',
      'description',
      'category',
      'priority',
      'resourceType',
      'resourceId',
      'resolutionNotes',
    ]

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        incident[field] = req.body[field]
      }
    })

    await incident.save()

    return res.status(200).json({
      success: true,
      message: 'Incident updated successfully.',
      incident,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// ========================================
// UPDATE INCIDENT STATUS
// Support and Admin only
// ========================================
export const updateIncidentStatus = async (req, res) => {
  try {
    const { status, resolutionNotes } = req.body

    const allowedStatuses = [
      'Open',
      'In Progress',
      'Resolved',
      'Closed',
    ]

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid incident status.',
      })
    }

    const incident = await Incident.findByPk(req.params.id)

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found.',
      })
    }

    incident.status = status

    if (resolutionNotes !== undefined) {
      incident.resolutionNotes = resolutionNotes
    }

    await incident.save()

    return res.status(200).json({
      success: true,
      message: 'Incident status updated successfully.',
      incident,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// ========================================
// ASSIGN INCIDENT
// Admin only
// ========================================
export const assignIncident = async (req, res) => {
  try {
    const { assignedTo } = req.body

    if (!assignedTo) {
      return res.status(400).json({
        success: false,
        message: 'Support user ID is required.',
      })
    }

    const supportUser = await User.findByPk(assignedTo)

    if (!supportUser || supportUser.role !== 'Support') {
      return res.status(400).json({
        success: false,
        message: 'The selected user is not a support engineer.',
      })
    }

    if (supportUser.status !== 'Active') {
      return res.status(400).json({
        success: false,
        message: 'The selected support account is inactive.',
      })
    }

    const incident = await Incident.findByPk(req.params.id)

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found.',
      })
    }

    incident.assignedTo = supportUser.id
    await incident.save()

    return res.status(200).json({
      success: true,
      message: 'Incident assigned successfully.',
      incident,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// ========================================
// DELETE INCIDENT
// Admin only
// ========================================
export const deleteIncident = async (req, res) => {
  try {
    const incident = await Incident.findByPk(req.params.id)

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found.',
      })
    }

    await incident.destroy()

    return res.status(200).json({
      success: true,
      message: 'Incident deleted successfully.',
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}
