import mongoose from 'mongoose'

const complaintSchema = new mongoose.Schema({
  complaintId: { type: String, required: true, unique: true, index: true },
  category: { type: String, required: true },
  district: { type: String, required: true },
  locality: { type: String, required: true },
  description: { type: String, required: true },
  contact: { type: String, default: '' },
  location: {
    lat: Number,
    lng: Number,
  },
  photoUrl: { type: String, required: true },
  photoPublicId: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Submitted', 'Under Review', 'Verified', 'In Progress', 'Resolved', 'Rejected / Needs More Information'],
    default: 'Submitted',
  },
  adminRemarks: { type: String, default: '' },
  resolutionDetails: { type: String, default: '' },
  resolutionEvidence: [{ url: String, publicId: String }],
  prioritySuggestion: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  duplicateOf: { type: String, default: '' },
  timeline: [{
    status: String,
    note: String,
    at: { type: Date, default: Date.now },
  }],
}, { timestamps: true })

export default mongoose.models.Complaint || mongoose.model('Complaint', complaintSchema)
