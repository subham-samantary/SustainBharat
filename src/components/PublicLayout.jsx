import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  BarChart3, BookOpen, FileDown, Home, Info, Lightbulb, Menu,
  MessageSquareWarning, Search, ShieldCheck, X, GitCompareArrows, TrendingUp,
} from 'lucide-react'

const navigation = [
  { label: 'Home / Overview', path: '/public', icon: Home, end: true },
  { label: 'Explore Districts', path: '/public/districts', icon: Search },
  { label: 'SDG Progress', path: '/public/sdg-progress', icon: BookOpen },
  { label: 'Compare Districts', path: '/public/compare', icon: GitCompareArrows },
  { label: 'Progress Trends', path: '/public/trends', icon: TrendingUp },
  { label: 'AI Insights', path: '/public/ai-insights', icon: Lightbulb },
  { label: 'Report an Issue', path: '/public/report', icon: MessageSquareWarning },
  { label: 'Track Complaint', path: '/public/track', icon: ShieldCheck },
  { label: 'Reports & Downloads', path: '/public/reports', icon: FileDown },
  { label: 'About Us', path: '/public/about', icon: Info },
]

export default function PublicLayout() {
  const [open, setOpen] = useState(false)

  return (
    <div className="public-shell">
      <header className="public-header">
        <NavLink to="/public" className="public-brand" onClick={() => setOpen(false)}>
          <span><BarChart3 /></span>
          <div><strong>SUSTAIN ODISHA</strong><small>Track Progress. Understand Impact.</small></div>
        </NavLink>
        <button className="public-menu-button" onClick={() => setOpen(value => !value)} aria-label="Toggle navigation">
          {open ? <X /> : <Menu />}
        </button>
        <nav className={`public-nav ${open ? 'open' : ''}`} aria-label="Public dashboard navigation">
          {navigation.map(({ label, path, icon: Icon, end }) => (
            <NavLink
              key={path}
              to={path}
              end={end}
              className={({ isActive }) => isActive ? 'active' : ''}
              onClick={() => setOpen(false)}
            >
              <Icon /><span>{label}</span>
            </NavLink>
          ))}
          <NavLink to="/public/report" className="public-report-button" onClick={() => setOpen(false)}>
            <MessageSquareWarning /> Report an Issue
          </NavLink>
        </nav>
      </header>
      <main className="public-main"><Outlet /></main>
      <footer className="public-footer">
        <div><strong>SUSTAIN ODISHA</strong><p>Citizen-friendly sustainable development progress dashboard.</p></div>
        <span>Illustrative sample data · Not official government statistics</span>
      </footer>
    </div>
  )
}
