import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard, Target, MapPinned, Sparkles, Database, BarChart3,
  Settings, Leaf, Bell, ChevronLeft, ChevronRight, UserRound, Menu, X, ShieldCheck
} from 'lucide-react'

const navigation = [
  { label: 'Overview Dashboard', path: '/overview', icon: LayoutDashboard },
  { label: 'SDG Monitoring', path: '/sdg-monitoring', icon: Target },
  { label: 'District Comparison', path: '/district-comparison', icon: MapPinned },
  { label: 'AI Insights', path: '/ai-insights', icon: Sparkles },
  { label: 'Data Management', path: '/data-management', icon: Database },
  { label: 'Reports & Analytics', path: '/reports', icon: BarChart3 },
  { label: 'Settings', path: '/settings', icon: Settings },
  { label: 'Administration', path: '/admin', icon: ShieldCheck },
]

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Leaf size={24} /></div>
          <div className="brand-copy"><strong>Sustainability</strong><span>3.0</span></div>
          <button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X /></button>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          <p className="nav-label">Workspace</p>
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? label : undefined}
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <NavLink to="/admin" className="admin-card" onClick={() => setMobileOpen(false)}>
            <div className="avatar"><UserRound size={19} /></div>
            <div className="admin-copy"><strong>Administrator</strong><span>Odisha SDG Cell</span></div>
          </NavLink>
          <button className="collapse-button" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar">
            {collapsed ? <ChevronRight /> : <ChevronLeft />}
          </button>
        </div>
      </aside>

      {mobileOpen && <button className="sidebar-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}

      <main className="main-area">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu /></button>
          <div className="topbar-title">
            <span>Odisha Sustainable Development Mission</span>
            <strong>Sustainability 3.0</strong>
          </div>
          <div className="topbar-actions">
            <div className="notification-wrap">
              <button className="icon-button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen(value => !value)}><Bell size={19} /><i /></button>
              {notificationsOpen && <div className="notification-panel"><strong>Notifications</strong><p>3 districts need environmental attention.</p><p>Dataset synchronization completed.</p></div>}
            </div>
            <NavLink to="/admin" className="mini-profile"><span>AD</span><div><strong>Admin</strong><small>Super Admin</small></div></NavLink>
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  )
}
