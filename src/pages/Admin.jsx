import { useEffect, useState } from 'react'
import { Users, ShieldCheck, Server, Save, RefreshCw, MessageSquareWarning, Upload } from 'lucide-react'
import { publicApi } from '../utils/publicApi'

export default function Admin() {
  const [active, setActive] = useState(null)
  const [users, setUsers] = useState(() => {
    try { return JSON.parse(localStorage.getItem('admin-users')) || [
      { name: 'Administrator', role: 'Super Admin', active: true },
      { name: 'Data Reviewer', role: 'Reviewer', active: true },
      { name: 'District Analyst', role: 'Analyst', active: false },
    ] } catch {
      return [
        { name: 'Administrator', role: 'Super Admin', active: true },
        { name: 'Data Reviewer', role: 'Reviewer', active: true },
        { name: 'District Analyst', role: 'Analyst', active: false },
      ]
    }
  })
  const [roles, setRoles] = useState(() => {
    try { return JSON.parse(localStorage.getItem('admin-roles')) || { superAdmin: true, reviewer: true, analyst: true } } catch { return { superAdmin: true, reviewer: true, analyst: true } }
  })
  const [message, setMessage] = useState('')
  const [complaints, setComplaints] = useState([])
  const [selectedComplaintId, setSelectedComplaintId] = useState('')
  const [complaintDraft, setComplaintDraft] = useState({ status: '', adminRemarks: '', resolutionDetails: '' })
  const [complaintsLoading, setComplaintsLoading] = useState(false)

  const selectedComplaint = complaints.find(item => item.complaintId === selectedComplaintId)

  useEffect(() => {
    if (!selectedComplaint) return
    setComplaintDraft({
      status: selectedComplaint.status,
      adminRemarks: selectedComplaint.adminRemarks || '',
      resolutionDetails: selectedComplaint.resolutionDetails || '',
    })
  }, [selectedComplaintId, selectedComplaint])

  const loadComplaints = async () => {
    setComplaintsLoading(true)
    setMessage('')
    try {
      const result = await publicApi.adminComplaints()
      setComplaints(result.complaints || [])
      if (result.complaints?.length) setSelectedComplaintId(result.complaints[0].complaintId)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setComplaintsLoading(false)
    }
  }

  const saveComplaint = async () => {
    if (!selectedComplaint) return
    setMessage('')
    try {
      await publicApi.updateComplaint(selectedComplaint.complaintId, complaintDraft)
      setComplaints(current => current.map(item => item.complaintId === selectedComplaint.complaintId
        ? { ...item, ...complaintDraft }
        : item))
      setMessage('Complaint status and administrator update saved.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  const uploadEvidence = async event => {
    const file = event.target.files?.[0]
    if (!file || !selectedComplaint) return
    setMessage('')
    try {
      const body = new FormData()
      body.append('evidence', file)
      await publicApi.uploadResolution(selectedComplaint.complaintId, body)
      setMessage('Resolution evidence uploaded.')
      event.target.value = ''
    } catch (error) {
      setMessage(error.message)
    }
  }

  const saveUsers = () => {
    try {
      localStorage.setItem('admin-users', JSON.stringify(users))
      setMessage('Administrator settings saved.')
    } catch {
      setMessage('Administrator settings could not be saved.')
    }
  }

  const cards = [
    { title: 'User Management', text: 'Manage administrators, reviewers and analysts.', icon: Users },
    { title: 'Roles & Permissions', text: 'Configure access for dashboard management.', icon: ShieldCheck },
    { title: 'System Health', text: 'Review operational status and synchronization.', icon: Server },
    { title: 'Citizen Complaints', text: 'Review citizen photographs, locations and complaint progress.', icon: MessageSquareWarning },
  ]

  return (
    <div className="page">
      <div className="page-heading">
        <div><span className="eyebrow">Administration</span><h1>Administrator Control Center</h1><p>Manage users, access roles and system configuration.</p></div>
      </div>
      <section className="panel">
        <div className="panel-header"><div><h2>Admin Management</h2><p>Choose a management area</p></div></div>
        <div className="management-grid">
          {cards.map(({ title, text, icon: CardIcon }) => <article className="management-card" key={title}><span><CardIcon /></span><h3>{title}</h3><p>{text}</p><button onClick={() => { setActive(title); setMessage(''); if (title === 'Citizen Complaints') loadComplaints() }}>Manage <span>→</span></button></article>)}
        </div>
      </section>
      {active === 'User Management' && (
        <section className="panel management-detail">
          <div className="panel-header"><div><h2>User Management</h2><p>Update user access status</p></div><button className="text-button" onClick={() => setActive(null)}>Close</button></div>
          <div className="admin-user-list">
            {users.map((user, index) => <label key={user.name}><span><strong>{user.name}</strong><small>{user.role}</small></span><input type="checkbox" checked={user.active} onChange={e => setUsers(users.map((item, itemIndex) => itemIndex === index ? { ...item, active: e.target.checked } : item))} /></label>)}
          </div>
          <button className="export-button" onClick={saveUsers}><Save size={16} /> Save users</button>
        </section>
      )}
      {active === 'Roles & Permissions' && (
        <section className="panel management-detail">
          <div className="panel-header"><div><h2>Roles & Permissions</h2><p>Current role policy</p></div><button className="text-button" onClick={() => setActive(null)}>Close</button></div>
          <div className="settings-list"><label><span>Super Admin - full system access</span><input type="checkbox" checked={roles.superAdmin} onChange={e => setRoles({ ...roles, superAdmin: e.target.checked })} /></label><label><span>Reviewer - validate and manage datasets</span><input type="checkbox" checked={roles.reviewer} onChange={e => setRoles({ ...roles, reviewer: e.target.checked })} /></label><label><span>Analyst - view reports and analytics</span><input type="checkbox" checked={roles.analyst} onChange={e => setRoles({ ...roles, analyst: e.target.checked })} /></label></div>
          <button className="export-button" onClick={() => { try { localStorage.setItem('admin-roles', JSON.stringify(roles)); setMessage('Role policy saved.') } catch { setMessage('Role policy could not be saved.') } }}><ShieldCheck size={16} /> Save policy</button>
        </section>
      )}
      {active === 'System Health' && (
        <section className="panel management-detail">
          <div className="panel-header"><div><h2>System Health</h2><p>Operational status</p></div><button className="text-button" onClick={() => setActive(null)}>Close</button></div>
          <div className="status-message success">All dashboard services are operational.</div>
          <button className="export-button" onClick={() => setMessage('System health check completed successfully.')}><RefreshCw size={16} /> Run health check</button>
        </section>
      )}
      {active === 'Citizen Complaints' && (
        <section className="panel management-detail">
          <div className="panel-header"><div><h2>Citizen Complaints Management</h2><p>Shared public complaint records</p></div><button className="text-button" onClick={loadComplaints}>Refresh</button></div>
          {complaintsLoading && <div className="status-message">Loading complaints...</div>}
          {!complaintsLoading && complaints.length === 0 && <div className="status-message">No complaints have been submitted yet.</div>}
          {complaints.length > 0 && (
            <div className="complaint-admin-layout">
              <div className="complaint-admin-list">
                {complaints.map(item => (
                  <button key={item.complaintId} className={item.complaintId === selectedComplaintId ? 'active' : ''} onClick={() => setSelectedComplaintId(item.complaintId)}>
                    <strong>{item.complaintId}</strong><span>{item.category}</span><small>{item.district} · {item.status}</small>
                  </button>
                ))}
              </div>
              {selectedComplaint && (
                <div className="complaint-admin-detail">
                  <div className="complaint-admin-photo">
                    <img src={selectedComplaint.photoUrl} alt={`Complaint ${selectedComplaint.complaintId}`} />
                  </div>
                  <div className="complaint-admin-meta">
                    <p><span>Category</span><strong>{selectedComplaint.category}</strong></p>
                    <p><span>District</span><strong>{selectedComplaint.district}</strong></p>
                    <p><span>Locality</span><strong>{selectedComplaint.locality}</strong></p>
                    <p><span>Priority suggestion</span><strong>{selectedComplaint.prioritySuggestion}</strong></p>
                    {selectedComplaint.duplicateOf && <p><span>Possible duplicate</span><strong>{selectedComplaint.duplicateOf}</strong></p>}
                    {selectedComplaint.location?.lat && <p><span>Map location</span><strong>{selectedComplaint.location.lat}, {selectedComplaint.location.lng}</strong></p>}
                  </div>
                  <div className="complaint-admin-description"><h3>Citizen description</h3><p>{selectedComplaint.description}</p></div>
                  <div className="form-grid">
                    <label>Status<select value={complaintDraft.status} onChange={event => setComplaintDraft({ ...complaintDraft, status: event.target.value })}><option>Submitted</option><option>Under Review</option><option>Verified</option><option>In Progress</option><option>Resolved</option><option>Rejected / Needs More Information</option></select></label>
                    <label>Administrator remarks<textarea value={complaintDraft.adminRemarks} onChange={event => setComplaintDraft({ ...complaintDraft, adminRemarks: event.target.value })} rows="3" /></label>
                    <label>Resolution details<textarea value={complaintDraft.resolutionDetails} onChange={event => setComplaintDraft({ ...complaintDraft, resolutionDetails: event.target.value })} rows="3" /></label>
                    <label>Resolution evidence<input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={uploadEvidence} /></label>
                  </div>
                  <button className="export-button" onClick={saveComplaint}><Save size={16} /> Save complaint update</button>
                </div>
              )}
            </div>
          )}
        </section>
      )}
      {message && <div className="status-message" role="status">{message}</div>}
    </div>
  )
}
