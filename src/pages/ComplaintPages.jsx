import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  CheckCircle2, Crosshair, ImagePlus, LocateFixed, MapPin, Search,
  ShieldCheck, Trash2, Upload,
} from 'lucide-react'
import { complaintCategories, complaintStatuses, districtNames, sampleDataNotice } from '../publicData'
import { publicApi } from '../utils/publicApi'

const markerIcon = L.divIcon({
  className: 'public-map-marker',
  html: '<span></span>',
  iconSize: [26, 26],
  iconAnchor: [13, 26],
})

function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect({ lat: event.latlng.lat, lng: event.latlng.lng })
    },
  })
  return null
}

function Notice() {
  return <div className="public-data-notice"><ShieldCheck /><span>{sampleDataNotice}</span></div>
}

export function ReportIssue() {
  const [form, setForm] = useState({
    category: '', district: '', locality: '', description: '', contact: '',
  })
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState('')
  const [location, setLocation] = useState(null)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState('')
  const [apiError, setApiError] = useState('')

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  const update = event => {
    const { name, value } = event.target
    setForm(current => ({ ...current, [name]: value }))
    setErrors(current => ({ ...current, [name]: undefined }))
  }

  const selectPhoto = event => {
    const file = event.target.files?.[0]
    if (!file) return
    const allowed = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowed.includes(file.type)) {
      setErrors(current => ({ ...current, photo: 'Use a JPG, JPEG, PNG or WebP image.' }))
      event.target.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors(current => ({ ...current, photo: 'The image must be 5 MB or smaller.' }))
      event.target.value = ''
      return
    }
    if (preview) URL.revokeObjectURL(preview)
    setPhoto(file)
    setPreview(URL.createObjectURL(file))
    setErrors(current => ({ ...current, photo: undefined }))
  }

  const removePhoto = () => {
    if (preview) URL.revokeObjectURL(preview)
    setPhoto(null)
    setPreview('')
  }

  const validate = () => {
    const next = {}
    if (!photo) next.photo = 'Select a photograph of the issue.'
    if (!form.category) next.category = 'Select a complaint category.'
    if (!form.district) next.district = 'Select an Odisha district.'
    if (form.locality.trim().length < 4) next.locality = 'Enter the exact problem location.'
    if (form.description.trim().length < 15) next.description = 'Describe the problem in at least 15 characters.'
    if (form.contact && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contact) && !/^[+]?[\d\s-]{7,15}$/.test(form.contact)) {
      next.contact = 'Enter a valid email address or phone number.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = async event => {
    event.preventDefault()
    setSuccess('')
    setApiError('')
    if (!validate()) return
    setSubmitting(true)
    try {
      const body = new FormData()
      body.append('photo', photo)
      Object.entries(form).forEach(([key, value]) => body.append(key, value))
      if (location) body.append('location', JSON.stringify(location))
      const result = await publicApi.submitComplaint(body)
      setSuccess(result.complaintId)
      setForm({ category: '', district: '', locality: '', description: '', contact: '' })
      removePhoto()
      setLocation(null)
    } catch (error) {
      setApiError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setApiError('Geolocation is not supported by this browser.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      position => setLocation({ lat: position.coords.latitude, lng: position.coords.longitude }),
      () => setApiError('Location permission was not granted. You can mark the issue manually on the map.'),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  return (
    <div className="public-page">
      <div className="public-page-heading"><div><span>Citizen complaint</span><h1>Report an Issue</h1><p>Upload a photograph and provide location details for local development problems.</p></div></div>
      <Notice />
      {success && <div className="public-success" role="status"><CheckCircle2 /><div><strong>Complaint submitted successfully</strong><p>Your complaint ID is <b>{success}</b>. Save it to track progress.</p></div></div>}
      {apiError && <div className="public-error" role="alert">{apiError}</div>}
      <form className="public-complaint-form" onSubmit={submit} noValidate>
        <section className="public-panel">
          <h2>1. Upload photograph</h2>
          {!preview ? (
            <label className={`public-upload ${errors.photo ? 'has-error' : ''}`}>
              <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={selectPhoto} />
              <ImagePlus /><strong>Select an issue photograph</strong><span>JPG, JPEG, PNG or WebP · Maximum 5 MB</span>
            </label>
          ) : (
            <div className="public-photo-preview"><img src={preview} alt="Selected issue preview" /><button type="button" onClick={removePhoto}><Trash2 /> Remove / replace</button></div>
          )}
          {errors.photo && <small className="public-field-error">{errors.photo}</small>}
        </section>

        <section className="public-panel">
          <h2>2. Complaint details</h2>
          <div className="public-form-grid">
            <label>Complaint category<select name="category" value={form.category} onChange={update}><option value="">Select category</option>{complaintCategories.map(item => <option key={item}>{item}</option>)}</select>{errors.category && <small>{errors.category}</small>}</label>
            <label>District<select name="district" value={form.district} onChange={update}><option value="">Select district</option>{districtNames.map(item => <option key={item}>{item}</option>)}</select>{errors.district && <small>{errors.district}</small>}</label>
            <label className="full">Locality / exact address<input name="locality" value={form.locality} onChange={update} placeholder="Village, ward, landmark or road name" />{errors.locality && <small>{errors.locality}</small>}</label>
            <label className="full">Description<textarea name="description" value={form.description} onChange={update} rows="5" placeholder="Describe the problem, its impact and any useful details" />{errors.description && <small>{errors.description}</small>}</label>
            <label className="full">Contact information <em>(optional)</em><input name="contact" value={form.contact} onChange={update} placeholder="Email address or phone number" />{errors.contact && <small>{errors.contact}</small>}<span>Contact details are protected and used only for complaint follow-up.</span></label>
          </div>
        </section>

        <section className="public-panel">
          <div className="public-map-heading"><div><h2>3. Mark issue location</h2><p>Click the map or use your current location.</p></div><button type="button" onClick={useCurrentLocation}><Crosshair /> Use my location</button></div>
          <div className="public-map">
            <MapContainer center={[20.2961, 85.8245]} zoom={7} scrollWheelZoom={true}>
              <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <MapClickHandler onSelect={setLocation} />
              {location && <Marker position={[location.lat, location.lng]} icon={markerIcon} />}
            </MapContainer>
          </div>
          {location && <p className="public-location"><MapPin /> Selected: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}</p>}
        </section>

        <button className="public-submit-button" type="submit" disabled={submitting}>
          {submitting ? <><span className="public-spinner" />Submitting complaint...</> : <><Upload /> Submit Complaint</>}
        </button>
      </form>
    </div>
  )
}

export function TrackComplaint() {
  const [id, setId] = useState('')
  const [complaint, setComplaint] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const statusIndex = useMemo(() => complaint ? complaintStatuses.indexOf(complaint.status) : -1, [complaint])

  const track = async event => {
    event.preventDefault()
    setError('')
    setComplaint(null)
    if (!id.trim()) {
      setError('Enter your complaint ID.')
      return
    }
    setLoading(true)
    try {
      setComplaint(await publicApi.trackComplaint(id.trim()))
    } catch (trackError) {
      setError(trackError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="public-page">
      <div className="public-page-heading"><div><span>Complaint status</span><h1>Track Complaint</h1><p>Enter the complaint ID received after submission.</p></div></div>
      <form className="public-track-form" onSubmit={track}>
        <label><Search /><input value={id} onChange={event => setId(event.target.value)} placeholder="Example: OD-2026-000123" /></label>
        <button disabled={loading}>{loading ? 'Searching...' : 'Track Complaint'}</button>
      </form>
      {error && <div className="public-error" role="alert">{error}</div>}
      {complaint && (
        <section className="public-panel public-track-result">
          <div className="public-track-header"><div><span>Complaint ID</span><h2>{complaint.complaintId}</h2><p>Submitted {new Date(complaint.createdAt).toLocaleString('en-IN')}</p></div><b>{complaint.status}</b></div>
          <div className="public-track-details"><p><span>Category</span><strong>{complaint.category}</strong></p><p><span>District</span><strong>{complaint.district}</strong></p><p><span>Locality</span><strong>{complaint.locality}</strong></p></div>
          <div className="public-timeline">
            {complaintStatuses.map((status, index) => (
              <div key={status} className={index <= statusIndex ? 'complete' : ''}><i>{index <= statusIndex ? <CheckCircle2 /> : index + 1}</i><span>{status}</span></div>
            ))}
          </div>
          <div className="public-admin-update"><h3>Latest administrator update</h3><p>{complaint.adminRemarks || 'No administrator update has been added yet.'}</p></div>
          {complaint.resolutionDetails && <div className="public-admin-update resolved"><h3>Resolution details</h3><p>{complaint.resolutionDetails}</p></div>}
        </section>
      )}
    </div>
  )
}
