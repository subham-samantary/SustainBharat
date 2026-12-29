import { Router } from 'express'
import { complaintUpload } from '../middleware/upload.js'
import {
  dashboard,
  health,
  submitComplaint,
  trackComplaint,
} from '../controllers/public.controller.js'

const router = Router()

router.get('/health', health)
router.get('/dashboard', dashboard)
router.post('/complaints', complaintUpload.single('photo'), submitComplaint)
router.get('/complaints/:complaintId', trackComplaint)

export default router
