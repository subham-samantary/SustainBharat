import { Router } from 'express'
import { complaintUpload } from '../middleware/upload.js'
import { authenticate, authorize } from '../middleware/auth.js'
import {
  listComplaints,
  updateComplaint,
  uploadResolution,
} from '../controllers/admin.controller.js'

const router = Router()

router.use(authenticate)

router.get('/complaints', authorize('super_admin', 'reviewer', 'analyst'), listComplaints)
router.patch('/complaints/:complaintId', authorize('super_admin', 'reviewer'), updateComplaint)
router.post('/complaints/:complaintId/resolution', authorize('super_admin', 'reviewer'), complaintUpload.single('evidence'), uploadResolution)

export default router
