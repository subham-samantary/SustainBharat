import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Overview from './pages/Overview'
import SecondaryPages from './pages/SecondaryPages'
import Admin from './pages/Admin'
import PublicLayout from './components/PublicLayout'
import PublicPages from './pages/PublicPages'
import { ReportIssue, TrackComplaint } from './pages/ComplaintPages'
import { AuthInfoPage, LoginPage } from './pages/Login'
import { RegisterPage } from './pages/Register'

function ProtectedAdminRoute({ children }) {
  const authenticated =
    localStorage.getItem('sustainability360AdminAuthenticated') === 'true'
    && Boolean(localStorage.getItem('sustainability360AdminToken'))
  return authenticated ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route path="register" element={<RegisterPage />} />
      <Route path="forgot-password" element={<AuthInfoPage type="forgot-password" />} />
      <Route path="privacy" element={<AuthInfoPage type="privacy" />} />
      <Route path="help-desk" element={<AuthInfoPage type="help-desk" />} />
      <Route path="public" element={<PublicLayout />}>
        <Route index element={<PublicPages type="overview" />} />
        <Route path="districts" element={<PublicPages type="districts" />} />
        <Route path="sdg-progress" element={<PublicPages type="sdg" />} />
        <Route path="compare" element={<PublicPages type="compare" />} />
        <Route path="trends" element={<PublicPages type="trends" />} />
        <Route path="ai-insights" element={<PublicPages type="ai" />} />
        <Route path="report" element={<ReportIssue />} />
        <Route path="track" element={<TrackComplaint />} />
        <Route path="reports" element={<PublicPages type="reports" />} />
        <Route path="about" element={<PublicPages type="about" />} />
        <Route path="*" element={<Navigate to="/public" replace />} />
      </Route>
      <Route element={<ProtectedAdminRoute><Layout /></ProtectedAdminRoute>}>
        <Route index element={<Overview />} />
        <Route path="overview" element={<Overview />} />
        <Route path="sdg-monitoring" element={<SecondaryPages type="sdg" />} />
        <Route path="district-comparison" element={<SecondaryPages type="district" />} />
        <Route path="ai-insights" element={<SecondaryPages type="ai" />} />
        <Route path="data-management" element={<SecondaryPages type="data" />} />
        <Route path="reports" element={<SecondaryPages type="reports" />} />
        <Route path="settings" element={<SecondaryPages type="settings" />} />
        <Route path="admin" element={<Admin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
