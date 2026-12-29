import Complaint from '../models/Complaint.js'
import { savePhoto } from '../services/imageStorage.js'

const allowedStatuses = [
  'Submitted',
  'Under Review',
  'Verified',
  'In Progress',
  'Resolved',
  'Rejected / Needs More Information',
]

function errorResponse(response, status, message) {
  return response.status(status).json({ message })
}

export async function listComplaints(_request, response) {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 }).lean()
    response.json({ complaints })
  } catch (error) {
    console.error('Admin complaint list failed:', error)
    errorResponse(response, 500, 'Complaints could not be retrieved.')
  }
}

export async function updateComplaint(request, response) {
  try {
    const { status, adminRemarks = '', resolutionDetails = '' } = request.body
    if (status && !allowedStatuses.includes(status)) {
      return errorResponse(response, 400, 'Invalid complaint status.')
    }
    const complaint = await Complaint.findOne({ complaintId: request.params.complaintId })
    if (!complaint) return errorResponse(response, 404, 'Complaint not found.')

    if (status && status !== complaint.status) {
      complaint.status = status
      complaint.timeline.push({ status, note: adminRemarks || 'Complaint status updated by an administrator.' })
    }
    complaint.adminRemarks = adminRemarks
    complaint.resolutionDetails = resolutionDetails
    await complaint.save()
    response.json({ complaintId: complaint.complaintId, status: complaint.status })
  } catch (error) {
    console.error('Complaint update failed:', error)
    errorResponse(response, 500, 'The complaint could not be updated.')
  }
}

export async function uploadResolution(request, response) {
  try {
    if (!request.file) return errorResponse(response, 400, 'Resolution evidence is required.')
    const complaint = await Complaint.findOne({ complaintId: request.params.complaintId })
    if (!complaint) return errorResponse(response, 404, 'Complaint not found.')
    const evidence = await savePhoto(request.file.buffer, request.file.mimetype)
    complaint.resolutionEvidence.push({ url: evidence.url, publicId: evidence.publicId })
    await complaint.save()
    response.status(201).json({ url: evidence.url })
  } catch (error) {
    console.error('Resolution upload failed:', error)
    errorResponse(response, 500, 'Resolution evidence could not be uploaded.')
  }
}
