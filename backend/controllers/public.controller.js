import mongoose from 'mongoose'
import Complaint from '../models/Complaint.js'
import Counter from '../models/Counter.js'
import { savePhoto } from '../services/imageStorage.js'
import {
  complaintCategories,
  districtNames,
  districts,
  progressTrends,
  sdgGoals,
  sampleDataNotice,
} from '../data/publicData.js'

const complaintStatuses = [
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

function priorityFor(category) {
  if (['Road Problems', 'Drainage Problems', 'Water Supply'].includes(category)) return 'High'
  if (['Environmental Pollution', 'Public Infrastructure'].includes(category)) return 'Medium'
  return 'Low'
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

async function nextComplaintId() {
  const year = new Date().getFullYear()
  const counter = await Counter.findOneAndUpdate(
    { key: `complaint-${year}` },
    { $inc: { value: 1 } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  )
  return `OD-${year}-${String(counter.value).padStart(6, '0')}`
}

export function health(_request, response) {
  response.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'not connected' })
}

export function dashboard(_request, response) {
  response.json({
    source: 'sample',
    notice: sampleDataNotice,
    districts,
    sdgGoals,
    progressTrends,
  })
}

export async function submitComplaint(request, response) {
  try {
    const { category, district, locality, description, contact = '', location = '{}' } = request.body
    if (!request.file) return errorResponse(response, 400, 'A complaint photograph is required.')
    if (!category || !district || !locality || !description) {
      return errorResponse(response, 400, 'Category, district, locality and description are required.')
    }
    if (!complaintCategories.includes(category) || !districtNames.includes(district)) {
      return errorResponse(response, 400, 'Select a valid complaint category and Odisha district.')
    }
    if (description.trim().length < 15 || locality.trim().length < 4) {
      return errorResponse(response, 400, 'Provide a more detailed location and description.')
    }
    if (description.trim().length > 2000 || locality.trim().length > 300 || contact.trim().length > 200) {
      return errorResponse(response, 400, 'One or more complaint fields are too long.')
    }

    let parsedLocation = {}
    if (location && location !== '{}') {
      try {
        parsedLocation = JSON.parse(location)
      } catch {
        return errorResponse(response, 400, 'The selected location is invalid.')
      }
      if (
        !Number.isFinite(parsedLocation.lat)
        || !Number.isFinite(parsedLocation.lng)
        || parsedLocation.lat < -90
        || parsedLocation.lat > 90
        || parsedLocation.lng < -180
        || parsedLocation.lng > 180
      ) {
        return errorResponse(response, 400, 'The selected location coordinates are invalid.')
      }
    }

    const duplicate = await Complaint.findOne({
      district,
      category,
      locality: { $regex: escapeRegex(locality.trim()), $options: 'i' },
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    }).sort({ createdAt: -1 })

    const photo = await savePhoto(request.file.buffer, request.file.mimetype)
    const complaint = await Complaint.create({
      complaintId: await nextComplaintId(),
      category,
      district,
      locality: locality.trim(),
      description: description.trim(),
      contact: contact.trim(),
      location: parsedLocation,
      photoUrl: photo.url,
      photoPublicId: photo.publicId,
      prioritySuggestion: priorityFor(category),
      duplicateOf: duplicate?.complaintId || '',
      timeline: [{ status: 'Submitted', note: 'Complaint submitted by a citizen.' }],
    })

    response.status(201).json({
      complaintId: complaint.complaintId,
      duplicateSuggestion: duplicate?.complaintId || null,
      prioritySuggestion: complaint.prioritySuggestion,
    })
  } catch (error) {
    console.error('Complaint submission failed:', error)
    errorResponse(response, 500, 'The complaint could not be saved. Please try again.')
  }
}

export async function trackComplaint(request, response) {
  try {
    const complaint = await Complaint.findOne({ complaintId: request.params.complaintId }).lean()
    if (!complaint) return errorResponse(response, 404, 'Complaint not found. Check the complaint ID.')
    response.json({
      complaintId: complaint.complaintId,
      category: complaint.category,
      district: complaint.district,
      locality: complaint.locality,
      createdAt: complaint.createdAt,
      status: complaint.status,
      adminRemarks: complaint.adminRemarks,
      resolutionDetails: complaint.resolutionDetails,
      photoUrl: complaint.photoUrl,
      location: complaint.location,
      timeline: complaint.timeline,
    })
  } catch (error) {
    console.error('Complaint lookup failed:', error)
    errorResponse(response, 500, 'The complaint could not be retrieved.')
  }
}
