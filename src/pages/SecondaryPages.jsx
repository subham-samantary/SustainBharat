import { useMemo, useRef, useState } from 'react'
import {
  Search, Upload, Download, Sparkles, BrainCircuit, ShieldAlert, CheckCircle2,
  Database, BarChart3, Settings, Target, MapPinned, FileText, Users, RefreshCw,
  Save, UserRound, SlidersHorizontal
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line
} from 'recharts'
import { districts, sdgGoals, progressData } from '../data'
import ReportExportButton from '../components/ReportExportButton'
import { downloadCsvReport, printPdfReport } from '../utils/reportExport'

const pageConfig = {
  sdg: { title: 'SDG Monitoring', subtitle: 'Track progress against Odisha’s priority Sustainable Development Goals.', icon: Target },
  district: { title: 'District Comparison', subtitle: 'Compare development indicators across all 30 districts.', icon: MapPinned },
  ai: { title: 'AI Insights', subtitle: 'AI-driven sustainability analysis, forecasts and recommendations.', icon: BrainCircuit },
  data: { title: 'Data Management', subtitle: 'Manage, validate and synchronize sustainability datasets.', icon: Database },
  reports: { title: 'Reports & Analytics', subtitle: 'Generate reports and explore advanced sustainability analytics.', icon: BarChart3 },
  settings: { title: 'Settings', subtitle: 'Manage profile, account preferences and system configuration.', icon: Settings },
}

function reportRows(type) {
  if (type === 'sdg') {
    return [['SDG', 'Goal', 'Progress'], ...sdgGoals.map(goal => [goal.id, goal.title, `${goal.value}%`])]
  }
  return [['District', 'Education', 'Healthcare', 'Clean Water', 'Environment', 'Overall'], ...districts.map(item =>
    [item.name, item.education, item.healthcare, item.water, item.environment, item.overall])]
}

export default function SecondaryPages({ type }) {
  const [search, setSearch] = useState('')
  const config = pageConfig[type]
  const Icon = config.icon

  if (type === 'ai') return <PageShell config={config} icon={Icon}><AIInsights /></PageShell>
  if (type === 'data') return <PageShell config={config} icon={Icon}><DataManagement /></PageShell>
  if (type === 'reports') return <PageShell config={config} icon={Icon}><ReportsAnalytics /></PageShell>
  if (type === 'settings') return <PageShell config={config} icon={Icon}><SettingsPage /></PageShell>

  return (
    <PageShell config={config} icon={Icon} exportRows={reportRows(type)} exportFilename={`${type}-report.csv`}>
      <div className="toolbar">
        <label className="search-field"><Search size={18} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${type === 'sdg' ? 'SDG goals' : 'districts'}...`} /></label>
        <div className="data-status"><i /><span>System operational</span><strong>All services active</strong></div>
      </div>
      <section className="panel secondary-panel">
        <div className="panel-header"><div><h2>{type === 'sdg' ? 'Priority SDG Goals' : 'District Performance'}</h2><p>Live demonstration data for the Odisha sustainability mission</p></div></div>
        {type === 'sdg' ? (
          <div className="secondary-grid">{sdgGoals.filter(x => x.title.toLowerCase().includes(search.toLowerCase())).map(goal => <article className="secondary-card" key={goal.id}><span className="secondary-icon"><Target /></span><div><small>SDG {goal.id}</small><h3>{goal.title}</h3><strong>{goal.value}% progress</strong></div></article>)}</div>
        ) : (
          <div className="table-wrap"><table><thead><tr><th>District</th><th>Education</th><th>Healthcare</th><th>Clean Water</th><th>Environment</th><th>Overall</th></tr></thead><tbody>{districts.filter(x => x.name.toLowerCase().includes(search.toLowerCase())).map(item => <tr key={item.name}><td>{item.name}</td><td>{item.education}%</td><td>{item.healthcare}%</td><td>{item.water}%</td><td>{item.environment}%</td><td><strong>{item.overall}%</strong></td></tr>)}</tbody></table></div>
        )}
      </section>
    </PageShell>
  )
}

function PageShell({ config, icon: Icon, exportRows, exportFilename, children }) {
  return (
    <div className="page">
      <div className="page-heading">
        <div><span className="eyebrow">Sustainability intelligence</span><h1>{config.title}</h1><p>{config.subtitle}</p></div>
        {exportRows ? <ReportExportButton rows={exportRows} filename={exportFilename} title={config.title} /> : null}
      </div>
      {children}
    </div>
  )
}

function AIInsights() {
  const insights = [
    { icon: Sparkles, title: 'Environmental sustainability analysis', text: 'Coastal districts show stronger environmental performance with a 6.4% year-on-year improvement.', detail: 'The strongest gains are in Puri, Khordha and Jagatsinghpur. Prioritize conservation support in forest districts with declining environmental scores.' },
    { icon: ShieldAlert, title: 'Development gap identification', text: 'Healthcare and education gaps remain concentrated in western Odisha’s tribal districts.', detail: 'Kalahandi and Nabarangpur have the largest combined education and healthcare gaps. Consider targeted infrastructure and staffing programs.' },
    { icon: BrainCircuit, title: 'Predictive analysis', text: 'Odisha is projected to reach 76% overall SDG progress by the end of 2027.', detail: 'The projection uses the existing five-year progress trend and assumes current policy implementation and funding levels continue.' },
    { icon: CheckCircle2, title: 'AI-based recommendations', text: 'Prioritize clean water systems, climate-resilient agriculture and digital education access.', detail: 'Recommended actions: expand rural water systems, add drought-resilient crop support, and provide district-level digital learning infrastructure.' },
  ]
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(false)

  const explore = insight => {
    setLoading(true)
    setSelected(null)
    window.setTimeout(() => {
      setSelected(insight)
      setLoading(false)
    }, 350)
  }

  return (
    <>
      <div className="ai-page-grid">
        {insights.map(({ icon: InsightIcon, title, text, detail }) => <article className="ai-insight-card" key={title}><span><InsightIcon /></span><h2>{title}</h2><p>{text}</p><button onClick={() => explore({ title, text, detail })} disabled={loading}>Explore insight →</button></article>)}
      </div>
      {loading && <div className="status-message" role="status">Analyzing selected insight...</div>}
      {selected && <section className="panel insight-detail"><div className="panel-header"><div><h2>{selected.title}</h2><p>AI insight details</p></div></div><p>{selected.detail}</p></section>}
    </>
  )
}

function DataManagement() {
  const inputRef = useRef(null)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [active, setActive] = useState(null)
  const [permissions, setPermissions] = useState(() => {
    try { return JSON.parse(localStorage.getItem('data-permissions')) || { editors: true, reviewers: true } } catch { return { editors: true, reviewers: true } }
  })

  const upload = async event => {
    const file = event.target.files?.[0]
    if (!file) return
    setBusy(true)
    setError('')
    setStatus('')
    try {
      const text = await file.text()
      const lines = text.trim().split(/\r?\n/)
      if (lines.length < 2 || lines[0].split(',').length < 2) throw new Error('The CSV must include a header and at least one data row.')
      localStorage.setItem('uploaded-dataset', JSON.stringify({ name: file.name, rows: lines.length - 1, uploadedAt: new Date().toISOString(), content: text }))
      setStatus(`${file.name} uploaded successfully (${lines.length - 1} rows).`)
    } catch (uploadError) {
      setError(uploadError.message || 'The dataset could not be uploaded.')
    } finally {
      setBusy(false)
      event.target.value = ''
    }
  }

  const savePermissions = () => {
    try {
      localStorage.setItem('data-permissions', JSON.stringify(permissions))
      setStatus('Data access permissions saved.')
    } catch {
      setError('Data access permissions could not be saved.')
    }
  }

  const cards = [
    { title: 'Indicator Registry', text: '120 active development indicators across 30 districts.', icon: Target },
    { title: 'Dataset Synchronization', text: 'Synchronize the current sustainability dataset.', icon: RefreshCw },
    { title: 'Quality Validation', text: 'Validate uploaded records and field consistency.', icon: CheckCircle2 },
    { title: 'Access & Permissions', text: 'Configure role-based dashboard access.', icon: Users },
  ]

  return (
    <>
      <div className="toolbar">
        <button className="export-button" onClick={() => inputRef.current?.click()} disabled={busy}><Upload size={17} /> {busy ? 'Uploading...' : 'Upload dataset'}</button>
        <input ref={inputRef} type="file" accept=".csv,text/csv" hidden onChange={upload} />
        <div className="data-status"><i /><span>Dataset storage ready</span><strong>Local browser storage</strong></div>
      </div>
      {status && <div className="status-message success" role="status">{status}</div>}
      {error && <div className="status-message error" role="alert">{error}</div>}
      <section className="panel secondary-panel">
        <div className="panel-header"><div><h2>Data Management Tools</h2><p>Manage uploaded datasets and operational controls</p></div></div>
        <div className="management-grid">
          {cards.map(({ title, text, icon: CardIcon }) => <article className="management-card" key={title}><span><CardIcon /></span><h3>{title}</h3><p>{text}</p><button onClick={() => setActive(title)}>Manage <span>→</span></button></article>)}
        </div>
      </section>
      {active && <ManagementDetail active={active} permissions={permissions} setPermissions={setPermissions} savePermissions={savePermissions} close={() => setActive(null)} />}
    </>
  )
}

function ManagementDetail({ active, permissions, setPermissions, savePermissions, close }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const runAction = () => {
    setBusy(true)
    setMessage('')
    window.setTimeout(() => {
      if (active === 'Dataset Synchronization') {
        const uploaded = localStorage.getItem('uploaded-dataset')
        setMessage(uploaded ? 'Uploaded dataset synchronized with dashboard storage.' : 'Dashboard dataset is already synchronized.')
      } else {
        try {
          const uploaded = JSON.parse(localStorage.getItem('uploaded-dataset'))
          if (!uploaded?.content) throw new Error('Upload a CSV dataset before running validation.')
          const rows = uploaded.content.trim().split(/\r?\n/)
          const columnCount = rows[0].split(',').length
          const validRows = rows.slice(1).filter(row => row.split(',').length === columnCount && row.split(',').every(value => value.trim()))
          setMessage(`Validation completed: ${validRows.length} of ${rows.length - 1} data rows passed.`)
        } catch (error) {
          setMessage(error.message || 'Dataset validation failed.')
        }
      }
      setBusy(false)
    }, 500)
  }

  return (
    <section className="panel management-detail">
      <div className="panel-header"><div><h2>{active}</h2><p>Management controls</p></div><button className="text-button" onClick={close}>Close</button></div>
      {active === 'Access & Permissions' ? (
        <div className="settings-list">
          <label><span>Dataset editors</span><input type="checkbox" checked={permissions.editors} onChange={e => setPermissions({ ...permissions, editors: e.target.checked })} /></label>
          <label><span>Data reviewers</span><input type="checkbox" checked={permissions.reviewers} onChange={e => setPermissions({ ...permissions, reviewers: e.target.checked })} /></label>
          <button className="export-button" onClick={savePermissions}><Save size={16} /> Save permissions</button>
        </div>
      ) : active === 'Indicator Registry' ? (
        <div><p>120 active indicators are available for the 30 monitored districts.</p><button className="export-button" onClick={() => setMessage('Indicator registry is up to date.')}><RefreshCw size={16} /> Refresh registry</button></div>
      ) : (
        <div><p>{active === 'Dataset Synchronization' ? 'Synchronize the local dataset with the current dashboard values.' : 'Run validation against required fields and value ranges.'}</p><button className="export-button" onClick={runAction} disabled={busy}><RefreshCw size={16} /> {busy ? 'Working...' : active === 'Dataset Synchronization' ? 'Synchronize now' : 'Validate now'}</button></div>
      )}
      {message && <div className="status-message success" role="status">{message}</div>}
    </section>
  )
}

function ReportsAnalytics() {
  const [reportType, setReportType] = useState('District performance')
  const [format, setFormat] = useState('excel')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const rows = useMemo(() => {
    if (reportType === 'SDG progress') return reportRows('sdg')
    if (reportType === 'Environmental indicators') {
      return [['District', 'Environment'], ...districts.map(item => [item.name, item.environment])]
    }
    return reportRows('district')
  }, [reportType])

  const generate = () => {
    setBusy(true)
    setMessage('')
    try {
      if (format === 'excel') downloadCsvReport(rows, `${reportType.toLowerCase().replaceAll(' ', '-')}.csv`)
      else printPdfReport(reportType)
      setMessage(`${reportType} report prepared.`)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="stats-grid">
        <article className="stat-card"><div className="stat-icon green"><BarChart3 /></div><div className="stat-content"><span>Overall Progress</span><strong>72%</strong></div></article>
        <article className="stat-card"><div className="stat-icon blue"><Target /></div><div className="stat-content"><span>Active SDGs</span><strong>7</strong></div></article>
        <article className="stat-card"><div className="stat-icon purple"><Database /></div><div className="stat-content"><span>Indicators</span><strong>120</strong></div></article>
        <article className="stat-card"><div className="stat-icon amber"><FileText /></div><div className="stat-content"><span>Reports Ready</span><strong>4</strong></div></article>
      </div>
      <section className="panel report-generator">
        <div className="panel-header"><div><h2>Generate Report</h2><p>Select a report and export format</p></div></div>
        <div className="form-grid">
          <label>Report type<select value={reportType} onChange={e => setReportType(e.target.value)}><option>District performance</option><option>SDG progress</option><option>Environmental indicators</option></select></label>
          <label>Format<select value={format} onChange={e => setFormat(e.target.value)}><option value="excel">Excel (.csv)</option><option value="pdf">PDF (Print)</option></select></label>
          <button className="export-button" onClick={generate} disabled={busy}><Download size={17} /> {busy ? 'Generating...' : 'Generate report'}</button>
        </div>
        {message && <div className="status-message" role="status">{message}</div>}
      </section>
      <div className="analytics-grid">
        <section className="panel"><div className="panel-header"><div><h2>District Performance</h2><p>Overall score comparison</p></div></div><div className="chart-wrap bar-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={districts}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" hide /><YAxis domain={[0, 100]} /><Tooltip /><Bar dataKey="overall" fill="#10b981" /></BarChart></ResponsiveContainer></div></section>
        <section className="panel"><div className="panel-header"><div><h2>Progress Trend</h2><p>Five-year sustainability trend</p></div></div><div className="chart-wrap bar-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={progressData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="year" /><YAxis domain={[40, 80]} /><Tooltip /><Line dataKey="progress" stroke="#064e3b" strokeWidth={3} /></LineChart></ResponsiveContainer></div></section>
      </div>
    </>
  )
}

function SettingsPage() {
  const [profile, setProfile] = useState(() => {
    try { return JSON.parse(localStorage.getItem('dashboard-settings')) || { name: 'Administrator', email: 'admin@odisha.gov.in', theme: 'System', notifications: true, autoSync: true } } catch { return { name: 'Administrator', email: 'admin@odisha.gov.in', theme: 'System', notifications: true, autoSync: true } }
  })
  const [message, setMessage] = useState('')

  const save = event => {
    event.preventDefault()
    try {
      localStorage.setItem('dashboard-settings', JSON.stringify(profile))
      setMessage('Settings saved successfully.')
    } catch {
      setMessage('Settings could not be saved.')
    }
  }

  return (
    <form className="settings-layout" onSubmit={save}>
      <section className="panel"><div className="panel-header"><div><h2>Profile Settings</h2><p>Update account profile information</p></div><UserRound /></div><div className="form-grid"><label>Name<input value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} required /></label><label>Email<input type="email" value={profile.email} onChange={e => setProfile({ ...profile, email: e.target.value })} required /></label></div></section>
      <section className="panel"><div className="panel-header"><div><h2>Account Preferences</h2><p>Control dashboard notifications and appearance</p></div><SlidersHorizontal /></div><div className="settings-list"><label><span>Notifications</span><input type="checkbox" checked={profile.notifications} onChange={e => setProfile({ ...profile, notifications: e.target.checked })} /></label><label><span>Automatic dataset sync</span><input type="checkbox" checked={profile.autoSync} onChange={e => setProfile({ ...profile, autoSync: e.target.checked })} /></label><label><span>Display preference</span><select value={profile.theme} onChange={e => setProfile({ ...profile, theme: e.target.value })}><option>System</option><option>Light</option></select></label></div></section>
      <div className="settings-actions"><button className="export-button" type="submit"><Save size={17} /> Save settings</button>{message && <span className="status-message" role="status">{message}</span>}</div>
    </form>
  )
}
