import { Router } from 'express'
import {
  aiInsights,
  districtComparison,
  districtDetail,
  historicalTrends,
  listDistricts,
  listSdgs,
  publicReport,
} from '../controllers/data.controller.js'

const router = Router()

router.get('/districts', listDistricts)
router.get('/districts/:district', districtDetail)
router.get('/sdgs', listSdgs)
router.get('/comparison', districtComparison)
router.get('/trends', historicalTrends)
router.get('/ai-insights', aiInsights)
router.get('/reports', publicReport)

export default router
