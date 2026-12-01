
import express from 'express'

import {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  updateIncidentStatus,
  assignIncident,
  deleteIncident,
} from '../controllers/incidentController.js'

import { protect } from '../middleware/authMiddleware.js'
import { authorize } from '../middleware/roleMiddleware.js'

const router = express.Router()

// Every incident route requires authentication.
router.use(protect)

// Employee, Support, Admin
router.post('/', createIncident)
router.get('/', getIncidents)
router.get('/:id', getIncidentById)

// Support and Admin
router.put('/:id', authorize('Support', 'Admin'), updateIncident)
router.patch('/:id/status', authorize('Support', 'Admin'), updateIncidentStatus)

// Admin only
router.patch('/:id/assign', authorize('Admin'), assignIncident)
router.delete('/:id', authorize('Admin'), deleteIncident)

export default router
