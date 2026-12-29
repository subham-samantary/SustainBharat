import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, CalendarDays, MapPin, TrendingUp, Building2, Gauge, AlertTriangle,
  Heart, BookOpen, Droplets, Zap, BriefcaseBusiness, Building, Leaf, ArrowUpRight,
  CheckCircle2, Sparkles, ShieldAlert, BrainCircuit
} from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell
} from 'recharts'
import { districts, sdgGoals, progressData, completionData, activities } from '../data'
import ReportExportButton from '../components/ReportExportButton'

const iconMap = { heart: Heart, book: BookOpen, droplet: Droplets, bolt: Zap, briefcase: BriefcaseBusiness, building: Building, leaf: Leaf }

function StatCard({ icon: Icon, label, value, change, tone }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={22} /></div>
      <div className="stat-content"><span>{label}</span><strong>{value}</strong><small><TrendingUp size={13} /> {change}</small></div>
    </article>
  )
}

function Panel({ title, subtitle, children, action }) {
  return (
    <section className="panel">
      <div className="panel-header"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>
      {children}
    </section>
  )
}

function StatusBadge({ status }) {
  return <span className={`status-badge ${status.toLowerCase().replaceAll(' ', '-')}`}><i />{status}</span>
}

export default function Overview() {
  const navigate = useNavigate()
  const [district, setDistrict] = useState('All Odisha')
  const [search, setSearch] = useState('')
  const [date, setDate] = useState('2026-12-26')

  const filteredDistricts = useMemo(() =>
    districts.filter(item => item.name.toLowerCase().includes(search.toLowerCase())),
  [search])

  const filteredGoals = useMemo(() =>
    sdgGoals.filter(item => item.title.toLowerCase().includes(search.toLowerCase())),
  [search])

  const selectedDistrict = district === 'All Odisha' ? null : districts.find(item => item.name === district)

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Sustainability intelligence</span>
          <h1>Sustainability Overview</h1>
          <p>Welcome back, Administrator! Here's how Odisha is progressing toward the SDGs.</p>
        </div>
        <ReportExportButton
          rows={[['District', 'Education', 'Healthcare', 'Clean Water', 'Environment', 'Overall'], ...districts.map(item => [item.name, item.education, item.healthcare, item.water, item.environment, item.overall])]}
          filename="odisha-sustainability-report.csv"
          title="Odisha Sustainability Report"
        />
      </div>

      <div className="toolbar">
        <label className="search-field"><Search size={18} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search goals or districts..." /></label>
        <label className="select-field"><CalendarDays size={17} /><input type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
        <label className="select-field"><MapPin size={17} /><select value={district} onChange={e => setDistrict(e.target.value)}><option>All Odisha</option>{districts.map(item => <option key={item.name}>{item.name}</option>)}</select></label>
        <div className="data-status"><i /><span>Data updated</span><strong>Today, 9:30 AM</strong></div>
      </div>

      <div className="stats-grid">
        <StatCard icon={Gauge} label="Overall SDG Progress" value={selectedDistrict ? `${selectedDistrict.overall}%` : '72%'} change="+4.8% this year" tone="green" />
        <StatCard icon={MapPin} label="Districts Monitored" value="30" change="100% coverage" tone="blue" />
        <StatCard icon={Building2} label="Development Indicators" value="120" change="+12 this quarter" tone="purple" />
        <StatCard icon={AlertTriangle} label="Goals Requiring Attention" value="8" change="3 high priority" tone="amber" />
      </div>

      <div className="dashboard-grid">
        <Panel title="SDG Progress Over Time" subtitle="Five-year sustainability progress trend" action={<span className="chart-key"><i /> Overall progress</span>}>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8efec" />
                <XAxis dataKey="year" tickLine={false} axisLine={false} />
                <YAxis domain={[40, 80]} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 30px rgba(6,78,59,.12)' }} />
                <Line type="monotone" dataKey="progress" stroke="#10B981" strokeWidth={3} dot={{ r: 5, fill: '#10B981', strokeWidth: 3, stroke: '#fff' }} activeDot={{ r: 7 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Odisha District Performance" subtitle="Select a district to view performance" action={<span className="live-pill"><i />Live map</span>}>
          <div className="district-map-layout">
            <div className="odisha-map">
              <svg viewBox="0 0 300 280" role="img" aria-label="Interactive Odisha district map">
                <path d="M140 12 L194 30 L220 75 L200 112 L225 145 L208 178 L238 213 L205 254 L153 266 L126 244 L82 251 L60 214 L76 177 L48 143 L72 105 L58 66 L91 39 Z" fill="#DDF7EC" stroke="#064E3B" strokeWidth="3" />
                <path d="M92 40 L121 67 L160 50 L199 77 M72 105 L121 108 L160 137 L201 112 M48 143 L96 151 L130 180 L170 147 L208 178 M82 251 L126 207 L153 266 M126 207 L170 147 L205 254" fill="none" stroke="#9EDDC9" strokeWidth="1.5" />
                {districts.slice(0, 8).map((item, i) => {
                  const positions = [[125,58],[169,79],[188,126],[138,116],[97,135],[116,174],[159,202],[92,211]]
                  return <g key={item.name} onClick={() => setDistrict(item.name)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') setDistrict(item.name) }} className="map-point" role="button" tabIndex="0">
                    <circle cx={positions[i][0]} cy={positions[i][1]} r="12" fill={item.overall > 75 ? '#10B981' : item.overall > 65 ? '#F59E0B' : '#EF4444'} stroke="#fff" strokeWidth="3" />
                    <text x={positions[i][0]} y={positions[i][1]+4} textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">{item.overall}</text>
                  </g>
                })}
              </svg>
              <div className="map-legend"><span><i className="good" />Good</span><span><i className="moderate" />Moderate</span><span><i className="attention" />Attention</span></div>
            </div>
            <div className="district-detail">
              <span className="detail-label">Selected district</span>
              <h3>{district}</h3>
              {selectedDistrict ? <>
                <div className="score-ring" style={{ '--score': `${selectedDistrict.overall * 3.6}deg` }}><span>{selectedDistrict.overall}%</span></div>
                <StatusBadge status={selectedDistrict.status} />
              </> : <div className="all-district-score"><strong>72%</strong><span>State average</span></div>}
              <label>District<select value={district} onChange={e => setDistrict(e.target.value)}><option>All Odisha</option>{districts.map(item => <option key={item.name}>{item.name}</option>)}</select></label>
            </div>
          </div>
        </Panel>
      </div>

      <Panel title="SDG Goal Progress" subtitle="Progress across priority sustainable development goals" action={<button className="text-button" onClick={() => navigate('/sdg-monitoring')}>View all goals <ArrowUpRight size={15} /></button>}>
        <div className="sdg-grid">
          {filteredGoals.map(goal => {
            const Icon = iconMap[goal.icon]
            return (
              <article className="sdg-card" key={goal.id}>
                <div className="sdg-top"><span className="sdg-icon" style={{ color: goal.color, background: `${goal.color}12` }}><Icon size={21} /></span><span className="sdg-number">SDG {goal.id}</span></div>
                <h3>{goal.title}</h3>
                <div className="progress-value"><strong>{goal.value}%</strong><StatusBadge status={goal.value >= 75 ? 'Good' : goal.value >= 65 ? 'Moderate' : 'Needs Attention'} /></div>
                <div className="progress-track"><i style={{ width: `${goal.value}%`, background: goal.color }} /></div>
              </article>
            )
          })}
        </div>
      </Panel>

      <div className="analytics-grid">
        <Panel title="District Performance" subtitle="Overall performance comparison">
          <div className="chart-wrap bar-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districts.slice(0, 6)} layout="vertical" margin={{ left: 18 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis type="category" dataKey="name" width={80} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: '#f4faf7' }} />
                <Bar dataKey="overall" fill="#10B981" radius={[0, 8, 8, 0]} barSize={13} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="SDG Completion Distribution" subtitle="Goal status across Odisha">
          <div className="donut-layout">
            <div className="donut-chart">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart><Pie data={completionData} dataKey="value" innerRadius={58} outerRadius={78} paddingAngle={4} stroke="none">{completionData.map(item => <Cell key={item.name} fill={item.color} />)}</Pie><Tooltip /></PieChart>
              </ResponsiveContainer>
              <div className="donut-center"><strong>72%</strong><span>Average</span></div>
            </div>
            <div className="donut-legend">{completionData.map(item => <div key={item.name}><i style={{ background: item.color }} /><span>{item.name}</span><strong>{item.value}%</strong></div>)}</div>
          </div>
        </Panel>
        <Panel title="Environmental Sustainability" subtitle="Year-wise environmental score">
          <div className="chart-wrap mini-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8efec" />
                <XAxis dataKey="year" tickLine={false} axisLine={false} />
                <YAxis domain={[40, 80]} tickLine={false} axisLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="environmental" stroke="#064E3B" strokeWidth={3} dot={{ r: 4, fill: '#064E3B', stroke: '#fff', strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <Panel title="District Comparison Table" subtitle="Key development indicators across selected districts" action={<button className="text-button" onClick={() => navigate('/district-comparison')}>Full comparison <ArrowUpRight size={15} /></button>}>
        <div className="table-wrap">
          <table>
            <thead><tr><th>District Name</th><th>Education</th><th>Healthcare</th><th>Clean Water</th><th>Environment</th><th>Overall Performance</th></tr></thead>
            <tbody>{filteredDistricts.map(item => <tr key={item.name}><td><span className="district-name"><i>{item.name.charAt(0)}</i>{item.name}</span></td><td>{item.education}%</td><td>{item.healthcare}%</td><td>{item.water}%</td><td>{item.environment}%</td><td><div className="table-performance"><strong>{item.overall}%</strong><StatusBadge status={item.status} /></div></td></tr>)}</tbody>
          </table>
        </div>
      </Panel>

      <div className="bottom-grid">
        <section className="ai-card">
          <div className="ai-head"><div><span className="ai-icon"><BrainCircuit /></span><div><span>AI-powered intelligence</span><h2>AI Insights</h2></div></div><Sparkles /></div>
          <div className="ai-grid">
            <div><span><TrendingUp />Environmental sustainability analysis</span><p>Coastal districts show stronger environmental performance, while forest regions need targeted conservation support.</p></div>
            <div><span><AlertTriangle />Development gap identification</span><p>Kalahandi and Nabarangpur require focused investment in healthcare and education infrastructure.</p></div>
            <div><span><Sparkles />Predictive analysis</span><p>Odisha is projected to reach 76% overall SDG progress by the end of 2027.</p></div>
            <div><span><CheckCircle2 />AI-based recommendations</span><p>Prioritize clean water systems and climate-resilient agriculture in western Odisha.</p></div>
          </div>
          <div className="risk-alert"><ShieldAlert /><div><strong>Risk alert</strong><span>3 districts show declining environmental indicators over the last quarter.</span></div><button onClick={() => navigate('/ai-insights')}>Review alerts</button></div>
        </section>

        <Panel title="Recent Activity" subtitle="Latest development and dataset updates">
          <div className="activity-list">
            {activities.map((item, i) => <div className="activity-item" key={item.title}><span className={`activity-icon ${item.type}`}>{i === 0 ? <TrendingUp /> : i === 1 ? <Leaf /> : <DatabaseIcon />}</span><div><strong>{item.title}</strong><p>{item.detail}</p><small>{item.time}</small></div></div>)}
          </div>
        </Panel>
      </div>
    </div>
  )
}

function DatabaseIcon() {
  return <span className="database-glyph">DB</span>
}
