import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  Eye,
  EyeOff,
  Leaf,
  LockKeyhole,
  Mail,
  UserRound,
} from 'lucide-react'
import './Login.css'
import './Register.css'

const districtColors = ['#86D6A5', '#63C78E', '#3DAE73', '#249A62', '#118654']

function OdishaMap() {
  const cells = Array.from({ length: 30 }, (_, index) => {
    const row = Math.floor(index / 5)
    const column = index % 5
    return {
      key: index,
      x: 28 + column * 44,
      y: 20 + row * 42,
      color: districtColors[(index * 3 + row) % districtColors.length],
    }
  })

  return (
    <svg viewBox="0 0 270 280" role="img" aria-label="Illustrative map of Odisha divided into 30 districts">
      <defs>
        <clipPath id="register-odisha-outline">
          <path d="M128 10 L171 25 L203 56 L194 87 L219 112 L203 145 L222 177 L199 211 L210 245 L172 268 L130 258 L95 269 L62 245 L72 211 L47 179 L63 146 L39 116 L62 82 L54 50 L91 31 Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#register-odisha-outline)">
        {cells.map(({ key, x, y, color }) => (
          <rect key={key} x={x} y={y} width="43" height="41" rx="5" fill={color} stroke="#064E3B" strokeOpacity=".45" strokeWidth="1.2" />
        ))}
      </g>
      <path d="M128 10 L171 25 L203 56 L194 87 L219 112 L203 145 L222 177 L199 211 L210 245 L172 268 L130 258 L95 269 L62 245 L72 211 L47 179 L63 146 L39 116 L62 82 L54 50 L91 31 Z" fill="none" stroke="#D4F5DF" strokeWidth="2.4" />
    </svg>
  )
}

function BrandPanel() {
  return (
    <aside className="auth-brand-panel register-brand-panel">
      <div className="auth-brand-top">
        <div className="auth-brand-lockup">
          <span className="auth-brand-icon"><Leaf size={25} strokeWidth={2.3} /></span>
          <div>
            <strong>Sustainability 360</strong>
            <span>ODISHA SDG OBSERVATORY</span>
          </div>
        </div>

        <div className="auth-brand-copy register-brand-copy">
          <small>PROGRESS, DISTRICT BY DISTRICT</small>
          <h1>A clearer picture of Odisha&apos;s progress.</h1>
          <p>Track sustainable development across 30 districts. Compare outcomes and see where action is needed.</p>
        </div>

        <div className="auth-map-card">
          <div className="auth-map-labels">
            <div><strong>ODISHA</strong><span>30 districts</span></div>
            <span className="auth-map-live"><i /> DEMO MAP</span>
          </div>
          <div className="auth-map-visual"><OdishaMap /></div>
          <p>Illustrative demo data · not official statistics</p>
        </div>
      </div>

      <div className="auth-brand-footer">
        <span />
        <p>INTELLIGENT SUSTAINABLE DEVELOPMENT TRACKING</p>
      </div>
    </aside>
  )
}

const initialForm = {
  fullName: '',
  role: '',
  email: '',
  password: '',
  confirmPassword: '',
  terms: false,
}

function validateField(name, value, form) {
  if (name === 'fullName') {
    if (!value.trim()) return 'Enter your full name.'
    if (value.trim().length < 2) return 'Full name must be at least 2 characters.'
  }

  if (name === 'role' && !value) return 'Select your role.'

  if (name === 'email') {
    if (!value.trim()) return 'Enter your email address.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address.'
  }

  if (name === 'password') {
    if (!value) return 'Create a password.'
    if (value.length < 8) return 'Password must be at least 8 characters.'
  }

  if (name === 'confirmPassword') {
    if (!value) return 'Re-enter your password.'
    if (value !== form.password) return 'Passwords do not match.'
  }

  if (name === 'terms' && !value) return 'Accept the Terms of Use and Privacy Policy.'

  return ''
}

function getFormErrors(form) {
  return Object.keys(initialForm).reduce((errors, name) => {
    const error = validateField(name, form[name], form)
    if (error) errors[name] = error
    return errors
  }, {})
}

export function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState(null)
  const submittingRef = useRef(false)
  const timerRef = useRef(null)

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current)
  }, [])

  const isValid = Object.keys(getFormErrors(form)).length === 0

  const updateField = event => {
    const { name, value, checked, type } = event.target
    const nextValue = type === 'checkbox' ? checked : value
    const nextForm = { ...form, [name]: nextValue }
    setForm(nextForm)
    setStatus(null)

    if (errors[name]) {
      setErrors(current => ({ ...current, [name]: validateField(name, nextValue, nextForm) }))
    }

    if (name === 'password' && form.confirmPassword) {
      setErrors(current => ({
        ...current,
        confirmPassword: validateField('confirmPassword', form.confirmPassword, nextForm),
      }))
    }
  }

  const handleBlur = event => {
    const { name, value, checked, type } = event.target
    const fieldValue = type === 'checkbox' ? checked : value
    setErrors(current => ({ ...current, [name]: validateField(name, fieldValue, form) }))
  }

  const handleSubmit = event => {
    event.preventDefault()
    if (submittingRef.current) return

    const nextErrors = getFormErrors(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setStatus({ type: 'error', text: 'Please correct the highlighted fields.' })
      return
    }

    submittingRef.current = true
    setSubmitting(true)
    setStatus(null)

    timerRef.current = window.setTimeout(() => {
      setStatus({ type: 'success', text: 'Account created successfully. Redirecting to sign in...' })
      timerRef.current = window.setTimeout(() => navigate('/login'), 1100)
    }, 900)
  }

  return (
    <main className="auth-page register-page">
      <BrandPanel />
      <section className="auth-form-panel register-form-panel">
        <div className="auth-form-wrap register-form-wrap">
          <div className="auth-demo-badge"><i /> DEMO WORKSPACE</div>
          <div className="auth-form-heading register-form-heading">
            <h2>Create your account</h2>
            <p>Register for access to the Sustainability 360 demo.</p>
          </div>

          <form className="auth-form register-form" onSubmit={handleSubmit} noValidate>
            <div className="register-field-row">
              <label className="auth-field">
                <span>Full name</span>
                <div className={`auth-input ${errors.fullName ? 'has-error' : ''}`}>
                  <UserRound size={19} />
                  <input
                    name="fullName"
                    value={form.fullName}
                    onChange={updateField}
                    onBlur={handleBlur}
                    placeholder="e.g. Priya Das"
                    autoComplete="name"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'full-name-error' : undefined}
                  />
                </div>
                {errors.fullName && <small id="full-name-error" role="alert">{errors.fullName}</small>}
              </label>

              <label className="auth-field">
                <span>Role</span>
                <div className={`auth-input register-select ${errors.role ? 'has-error' : ''}`}>
                  <BriefcaseBusiness size={19} />
                  <select
                    name="role"
                    value={form.role}
                    onChange={updateField}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(errors.role)}
                    aria-describedby={errors.role ? 'role-error' : undefined}
                  >
                    <option value="" disabled>Select a role</option>
                    <option value="Administrator">Administrator</option>
                    <option value="District Officer">District Officer</option>
                    <option value="Data Analyst">Data Analyst</option>
                    <option value="Researcher">Researcher</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                </div>
                {errors.role && <small id="role-error" role="alert">{errors.role}</small>}
              </label>
            </div>

            <label className="auth-field">
              <span>Email address</span>
              <div className={`auth-input ${errors.email ? 'has-error' : ''}`}>
                <Mail size={19} />
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={updateField}
                  onBlur={handleBlur}
                  placeholder="name@example.org"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                />
              </div>
              {errors.email && <small id="email-error" role="alert">{errors.email}</small>}
            </label>

            <label className="auth-field">
              <span>Password</span>
              <div className={`auth-input ${errors.password ? 'has-error' : ''}`}>
                <LockKeyhole size={19} />
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={updateField}
                  onBlur={handleBlur}
                  placeholder="At least 8 characters."
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                />
                <button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
              {errors.password && <small id="password-error" role="alert">{errors.password}</small>}
            </label>

            <label className="auth-field">
              <span>Confirm password</span>
              <div className={`auth-input ${errors.confirmPassword ? 'has-error' : ''}`}>
                <LockKeyhole size={19} />
                <input
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={updateField}
                  onBlur={handleBlur}
                  placeholder="Re-enter your password."
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
                />
                <button type="button" onClick={() => setShowConfirmPassword(value => !value)} aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}>
                  {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
              {errors.confirmPassword && <small id="confirm-password-error" role="alert">{errors.confirmPassword}</small>}
            </label>

            <div className="register-terms">
              <label className="auth-checkbox">
                <input name="terms" type="checkbox" checked={form.terms} onChange={updateField} onBlur={handleBlur} />
                <span><Check size={13} /></span>
                <span className="register-terms-text">
                  I agree to the <Link to="/privacy">Terms of Use</Link> and <Link to="/privacy">Privacy Policy</Link>.
                </span>
              </label>
              {errors.terms && <small role="alert">{errors.terms}</small>}
            </div>

            {status && (
              <div className={`register-status ${status.type}`} role="status" aria-live="polite">
                {status.text}
              </div>
            )}

            <button className="auth-submit register-submit" type="submit" disabled={!isValid || submitting}>
              {submitting ? <><span className="auth-spinner" /> Creating account...</> : <>Create account <ArrowRight size={18} /></>}
            </button>
          </form>

          <p className="auth-create-account register-sign-in">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>

        <footer className="auth-footer register-footer">
          <div>
            <Link to="/privacy">Privacy</Link>
            <Link to="/help-desk">Help desk</Link>
          </div>
          <span>© 2026 Sustainability 360</span>
        </footer>
      </section>
    </main>
  )
}
