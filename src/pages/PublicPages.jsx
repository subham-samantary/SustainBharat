import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight, BarChart3, Building2, CheckCircle2, Download, Droplets,
  HeartPulse, Leaf, Lightbulb, MapPin, Search, Sparkles, Target,
  TrendingUp, Zap,
} from 'lucide-react'
import {
  Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts'
import { districts, progressTrends, sampleDataNotice, sdgGoals } from '../publicData'
import { publicApi } from '../utils/publicApi'
import { downloadCsvReport, printPdfReport } from '../utils/reportExport'

function PageHeading({ eyebrow, title, text, action }) {
  return (
    <div className="public-page-heading">
      <div><span>{eyebrow}</span><h1>{title}</h1><p>{text}</p></div>
      {action}
    </div>
  )
}

function Notice() {
  return <div className="public-data-notice"><Lightbulb /><span>{sampleDataNotice}</span></div>
}

function ProgressBar({ value, color = '#2563EB' }) {
  return <div className="public-progress"><i style={{ width: `${value}%`, background: color }} /></div>
}

export default function PublicPages({ type }) {
  if (type === 'districts') return <DistrictExplorer />
  if (type === 'sdg') return <SdgProgress />
  if (type === 'compare') return <DistrictComparison />
  if (type === 'trends') return <ProgressTrends />
  if (type === 'ai') return <AiInsights />
  if (type === 'reports') return <ReportsDownloads />
  if (type === 'about') return <About />
  return <Overview />
}

function Overview() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    publicApi.dashboard()
      .then(setData)
      .catch(error => setApiError(error.message))
  }, [])

  const current = data?.districts || districts
  const average = Math.round(current.reduce((sum, item) => sum + item.overall, 0) / current.length)
  const topDistricts = [...current].sort((a, b) => b.overall - a.overall).slice(0, 5)

  return (
    <div className="public-page">
      <PageHeading
        eyebrow="Citizen dashboard"
        title="SUSTAIN ODISHA"
        text="Track Progress. Understand Impact. Build a Sustainable Odisha."
        action={<button className="public-primary-button" onClick={() => navigate('/public/report')}><Target /> Report an Issue</button>}
      />
      <Notice />
      {apiError && <div className="public-error" role="alert">Dashboard API unavailable: {apiError}. Showing local sample data.</div>}

      <section className="public-hero">
        <div>
          <span>ODISHA DEVELOPMENT OVERVIEW</span>
          <h2>See where progress is happening—and where support is needed.</h2>
          <p>Explore district-level sustainable development indicators through clear, accessible visualizations.</p>
          <button onClick={() => navigate('/public/districts')}>Explore districts <ArrowRight /></button>
        </div>
        <div className="public-hero-score">
          <span>Overall sample progress</span><strong>{average}%</strong>
          <ProgressBar value={average} />
          <small>Across 30 districts</small>
        </div>
      </section>

      <div className="public-stat-grid">
        <article><span><MapPin /></span><div><small>Total Districts Covered</small><strong>30</strong></div></article>
        <article><span><Target /></span><div><small>Total SDGs Tracked</small><strong>6</strong></div></article>
        <article><span><BarChart3 /></span><div><small>Development Indicators</small><strong>120</strong></div></article>
        <article><span><CheckCircle2 /></span><div><small>Verified Data Records</small><strong>—</strong><em>Awaiting verified source</em></div></article>
      </div>

      <div className="public-dashboard-grid">
        <section className="public-panel">
          <div className="public-panel-heading"><div><h2>District-wise progress overview</h2><p>Sample overall development score</p></div></div>
          <div className="public-chart"><ResponsiveContainer width="100%" height="100%">
            <BarChart data={topDistricts} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} />
              <YAxis type="category" dataKey="name" width={92} />
              <Tooltip />
              <Bar dataKey="overall" fill="#2563EB" radius={[0, 7, 7, 0]} />
            </BarChart>
          </ResponsiveContainer></div>
        </section>
        <section className="public-panel">
          <div className="public-panel-heading"><div><h2>Important development highlights</h2><p>Based only on the displayed sample data</p></div></div>
          <div className="public-highlight-list">
            <div><span><TrendingUp /></span><p><strong>Highest sample score</strong>{topDistricts[0]?.name} · {topDistricts[0]?.overall}%</p></div>
            <div><span><Droplets /></span><p><strong>Water access focus</strong>Review districts below 65% in clean water.</p></div>
            <div><span><Leaf /></span><p><strong>Climate action focus</strong>Climate and environmental indicators need stronger data.</p></div>
          </div>
        </section>
      </div>

      <section className="public-panel">
        <div className="public-panel-heading"><div><h2>Recently updated indicators</h2><p>Update dates will appear when verified data is connected</p></div></div>
        <div className="public-update-grid">
          {[
            ['Education', 'Quality Education', 'Sample data'],
            ['Healthcare', 'Good Health', 'Sample data'],
            ['Water', 'Clean Water', 'Sample data'],
            ['Environment', 'Climate Action', 'Sample data'],
          ].map(([label, goal, status]) => (
            <article key={label}><span>{label}</span><strong>{goal}</strong><small>{status}</small></article>
          ))}
        </div>
      </section>
    </div>
  )
}

function DistrictExplorer() {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(districts[0].name)
  const filtered = districts.filter(item => item.name.toLowerCase().includes(search.toLowerCase()))
  const district = districts.find(item => item.name === selected)

  return (
    <div className="public-page">
      <PageHeading eyebrow="District intelligence" title="Explore Districts" text="Search and review the development profile of every Odisha district." />
      <Notice />
      <div className="public-toolbar">
        <label><Search /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search district..." /></label>
        <select value={selected} onChange={event => setSelected(event.target.value)}>{districts.map(item => <option key={item.name}>{item.name}</option>)}</select>
      </div>
      <div className="public-district-layout">
        <section className="public-panel district-list">
          <h2>30 districts</h2>
          {filtered.map(item => (
            <button key={item.name} className={selected === item.name ? 'active' : ''} onClick={() => setSelected(item.name)}>
              <span>{item.name.charAt(0)}</span><div><strong>{item.name}</strong><small>{item.status}</small></div><b>{item.overall}%</b>
            </button>
          ))}
        </section>
        <section className="public-panel district-detail">
          <span className="public-kicker">Selected district</span><h2>{district.name}</h2><p>Sample development profile</p>
          <div className="public-score-ring"><strong>{district.overall}%</strong><span>Overall score</span></div>
          <div className="public-indicator-grid">
            {[
              ['Education', district.education, '#2563EB'],
              ['Healthcare', district.healthcare, '#16A34A'],
              ['Clean water', district.water, '#0891B2'],
              ['Environment', district.environment, '#059669'],
              ['Renewable energy', district.renewable, '#D97706'],
              ['Infrastructure', district.infrastructure, '#7C3AED'],
            ].map(([label, value, color]) => <article key={label}><div><span>{label}</span><strong>{value}%</strong></div><ProgressBar value={value} color={color} /></article>)}
          </div>
        </section>
      </div>
    </div>
  )
}

function SdgProgress() {
  const [selected, setSelected] = useState(sdgGoals[0])
  return (
    <div className="public-page">
      <PageHeading eyebrow="SDG monitoring" title="SDG Progress" text="Explore selected Sustainable Development Goals and their current sample status." />
      <Notice />
      <div className="public-sdg-grid">
        {sdgGoals.map(goal => (
          <button key={goal.id} className={selected.id === goal.id ? 'active' : ''} onClick={() => setSelected(goal)}>
            <span>SDG {goal.id}</span><strong>{goal.title}</strong><b>{goal.value}%</b><ProgressBar value={goal.value} color={goal.color} />
          </button>
        ))}
      </div>
      <section className="public-panel public-sdg-detail">
        <div><span>Selected goal</span><h2>{selected.title}</h2><p>Current sample status: <strong>{selected.value >= 75 ? 'On Track' : selected.value >= 65 ? 'Moderate' : 'Needs Attention'}</strong></p></div>
        <div className="public-sdg-score" style={{ '--goal-color': selected.color }}>{selected.value}%</div>
        <div className="public-sdg-columns">
          <article><h3>Related indicators</h3>{selected.indicators.map(item => <p key={item}><CheckCircle2 /> {item}</p>)}</article>
          <article><h3>Historical progress</h3><div className="public-mini-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={progressTrends}><XAxis dataKey="year" /><YAxis domain={[40, 80]} /><Tooltip /><Line dataKey="progress" stroke={selected.color} strokeWidth={3} /></LineChart></ResponsiveContainer></div></article>
          <article><h3>Areas requiring improvement</h3><p>{selected.improvement}</p></article>
        </div>
      </section>
    </div>
  )
}

function DistrictComparison() {
  const [selected, setSelected] = useState(['Khordha', 'Cuttack', 'Puri'])
  const toggle = name => setSelected(current => current.includes(name) ? (current.length > 2 ? current.filter(item => item !== name) : current) : [...current, name])
  const comparison = districts.filter(item => selected.includes(item.name))

  return (
    <div className="public-page">
      <PageHeading eyebrow="Side-by-side analysis" title="Compare Districts" text="Select two or more districts to compare sample development performance." />
      <Notice />
      <div className="public-selector">
        {districts.map(item => <button key={item.name} className={selected.includes(item.name) ? 'active' : ''} onClick={() => toggle(item.name)}>{item.name}</button>)}
      </div>
      <section className="public-panel">
        <div className="public-panel-heading"><div><h2>Overall performance comparison</h2><p>At least two districts are required</p></div></div>
        <div className="public-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={comparison}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis domain={[0, 100]} /><Tooltip /><Legend /><Bar dataKey="overall" name="Overall" fill="#2563EB" /></BarChart></ResponsiveContainer></div>
      </section>
      <section className="public-panel">
        <div className="public-panel-heading"><div><h2>Development indicator comparison</h2><p>Education, healthcare, water and environment</p></div></div>
        <div className="public-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={comparison}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis domain={[0, 100]} /><Tooltip /><Legend /><Line dataKey="education" stroke="#2563EB" /><Line dataKey="healthcare" stroke="#16A34A" /><Line dataKey="water" stroke="#0891B2" /><Line dataKey="environment" stroke="#059669" /></LineChart></ResponsiveContainer></div>
      </section>
    </div>
  )
}

function ProgressTrends() {
  const [district, setDistrict] = useState('Odisha overall')
  const [metric, setMetric] = useState('progress')
  return (
    <div className="public-page">
      <PageHeading eyebrow="Historical sample trends" title="Progress Trends" text="Review available year-wise sample progression. No official historical statistics are implied." />
      <Notice />
      <div className="public-toolbar"><select value={district} onChange={event => setDistrict(event.target.value)}><option>Odisha overall</option>{districts.map(item => <option key={item.name}>{item.name}</option>)}</select><select value={metric} onChange={event => setMetric(event.target.value)}><option value="progress">Overall progress</option><option value="education">Education</option><option value="healthcare">Healthcare</option><option value="environment">Environment</option></select></div>
      <section className="public-panel">
        <div className="public-panel-heading"><div><h2>{district} · {metric} trend</h2><p>Available sample years: 2021–2025</p></div></div>
        <div className="public-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={progressTrends}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="year" /><YAxis domain={[40, 80]} /><Tooltip /><Line type="monotone" dataKey={metric} stroke="#2563EB" strokeWidth={3} dot={{ r: 5 }} /></LineChart></ResponsiveContainer></div>
      </section>
      <div className="public-trend-cards">
        {progressTrends.slice(-2).map(item => <article key={item.year}><span>{item.year}</span><strong>{item.progress}%</strong><small>Overall sample progress</small></article>)}
      </div>
    </div>
  )
}

function AiInsights() {
  const [district, setDistrict] = useState('Kalahandi')
  const selected = districts.find(item => item.name === district)
  const weak = ['education', 'healthcare', 'water', 'environment', 'renewable', 'infrastructure'].map(key => ({ key, value: selected[key] })).sort((a, b) => a.value - b.value)
  return (
    <div className="public-page">
      <PageHeading eyebrow="Decision support" title="AI Insights" text="Rule-based sample insights only. No fabricated predictions or official AI results." />
      <Notice />
      <div className="public-toolbar"><select value={district} onChange={event => setDistrict(event.target.value)}>{districts.map(item => <option key={item.name}>{item.name}</option>)}</select></div>
      <div className="public-ai-grid">
        <section className="public-panel"><span><Target /></span><h2>Development gaps</h2><p>The lowest sample indicator is <strong>{weak[0].key}</strong> at {weak[0].value}%.</p></section>
        <section className="public-panel"><span><Lightbulb /></span><h2>Improvement opportunity</h2><p>Prioritize {weak[0].key} support and strengthen local verification of the related indicators.</p></section>
        <section className="public-panel"><span><Sparkles /></span><h2>Future trend</h2><p>Future projections require sufficient verified historical data. This view does not generate predictions.</p></section>
      </div>
    </div>
  )
}

function ReportsDownloads() {
  const [type, setType] = useState('district')
  const [message, setMessage] = useState('')
  const rows = type === 'district'
    ? [['District', 'Education', 'Healthcare', 'Water', 'Environment', 'Overall'], ...districts.map(item => [item.name, item.education, item.healthcare, item.water, item.environment, item.overall])]
    : [['SDG', 'Goal', 'Progress'], ...sdgGoals.map(item => [item.id, item.title, item.value])]

  const exportData = format => {
    try {
      if (format === 'csv') downloadCsvReport(rows, `sustain-odisha-${type}-sample.csv`)
      else printPdfReport(`Sustain Odisha ${type} sample report`)
      setMessage(format === 'csv' ? 'CSV report downloaded.' : 'Print dialog opened for PDF export.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <div className="public-page">
      <PageHeading eyebrow="Public reports" title="Reports & Downloads" text="Download available sample reports and review report source information." />
      <Notice />
      <section className="public-panel public-report-generator">
        <div><h2>Generate a report</h2><p>Choose a report category and export format.</p></div>
        <select value={type} onChange={event => setType(event.target.value)}><option value="district">District-wise development</option><option value="sdg">SDG progress</option></select>
        <button onClick={() => exportData('csv')}><Download /> Download Excel (.csv)</button>
        <button onClick={() => exportData('pdf')}><Download /> PDF (Print)</button>
        {message && <span role="status">{message}</span>}
      </section>
      <section className="public-panel"><h2>Data sources</h2><p>Current source: illustrative local sample data. Verified government or official dataset sources will be shown here once connected.</p><p>Report generation date: {new Date().toLocaleDateString('en-IN')}</p></section>
    </div>
  )
}

function About() {
  return (
    <div className="public-page public-about">
      <PageHeading eyebrow="About the project" title="SUSTAIN ODISHA" text="A transparent citizen interface for understanding sustainable development progress." />
      <section className="public-panel"><h2>Project introduction</h2><p>SUSTAIN ODISHA helps citizens explore district-wise sustainable development information through accessible dashboards and public complaint tracking.</p></section>
      <div className="public-about-grid">
        <section className="public-panel"><span><Target /></span><h2>Objectives</h2><p>Make development progress understandable, support informed citizen participation and improve accountability.</p></section>
        <section className="public-panel"><span><Building2 /></span><h2>Benefits for Odisha citizens</h2><p>Explore district progress, compare indicators, submit local issues and track complaint resolution.</p></section>
        <section className="public-panel"><span><HeartPulse /></span><h2>Citizen participation</h2><p>Photo-based complaints provide a direct channel for reporting local development problems.</p></section>
      </div>
      <section className="public-panel"><h2>Transparency and accountability</h2><p>All current scores are clearly marked as sample data. Official statistics and verified source dates should be connected before public use as government evidence.</p></section>
    </div>
  )
}
