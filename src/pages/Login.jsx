import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Leaf,
  LockKeyhole,
  Mail,
} from 'lucide-react'
import './Login.css'
import { authApi } from '../utils/publicApi'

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
        <clipPath id="odisha-outline">
          <path d="M128 10 L171 25 L203 56 L194 87 L219 112 L203 145 L222 177 L199 211 L210 245 L172 268 L130 258 L95 269 L62 245 L72 211 L47 179 L63 146 L39 116 L62 82 L54 50 L91 31 Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#odisha-outline)">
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
    <aside className="auth-brand-panel">
      <div className="auth-brand-top">
        <div className="auth-brand-lockup">
          <span className="auth-brand-icon"><Leaf size={25} strokeWidth={2.3} /></span>
          <div>
            <strong>Sustainability 360</strong>
            <span>ODISHA SDG OBSERVATORY</span>
          </div>
        </div>

        <div className="auth-brand-copy">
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

export function LoginPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const rememberedEmail = localStorage.getItem('sustainability360RememberedEmail')
    if (rememberedEmail) {
      setForm(current => ({ ...current, email: rememberedEmail, remember: true }))
    }
  }, [])

  const validate = () => {
    const nextErrors = {}
    if (!form.email.trim()) nextErrors.email = 'Enter your email address.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.'
    if (!form.password) nextErrors.password = 'Enter your password.'
    else if (form.password.length < 6) nextErrors.password = 'Password must be at least 6 characters.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async event => {
    event.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      const result = await authApi.login(form.email.trim(), form.password)
      if (form.remember) localStorage.setItem('sustainability360RememberedEmail', form.email.trim())
      else localStorage.removeItem('sustainability360RememberedEmail')
      localStorage.setItem('sustainability360AdminToken', result.token)
      localStorage.setItem('sustainability360AdminAuthenticated', 'true')
      navigate('/overview')
    } catch (error) {
      setErrors(current => ({ ...current, password: error.message || 'Login could not be completed.' }))
    } finally {
      setSubmitting(false)
    }
  }

  const updateField = event => {
    const { name, value, checked, type } = event.target
    setForm(current => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
    if (errors[name]) setErrors(current => ({ ...current, [name]: undefined }))
  }

  return (
    <main className="auth-page">
      <BrandPanel />
      <section className="auth-form-panel">
        <div className="auth-form-wrap">
          <div className="auth-demo-badge"><i /> DEMO WORKSPACE</div>
          <div className="auth-form-heading">
            <h2>Welcome back</h2>
            <p>Sign in to your Sustainability 360 workspace.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <label className="auth-field">
              <span>Email address</span>
              <div className={`auth-input ${errors.email ? 'has-error' : ''}`}>
                <Mail size={19} />
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={updateField}
                  onBlur={validate}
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
                  onBlur={validate}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                />
                <button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
              {errors.password && <small id="password-error" role="alert">{errors.password}</small>}
            </label>

            <div className="auth-form-options">
              <label className="auth-checkbox">
                <input name="remember" type="checkbox" checked={form.remember} onChange={updateField} />
                <span><Check size={13} /></span>
                Remember me
              </label>
              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            <button className="auth-submit" type="submit" disabled={submitting}>
              {submitting ? <><span className="auth-spinner" /> Signing in...</> : <>Sign in <ArrowRight size={18} /></>}
            </button>
          </form>

          <p className="auth-create-account">
            New to Sustainability 360? <Link to="/register">Create an account</Link>
          </p>
        </div>

        <footer className="auth-footer">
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

export function AuthInfoPage({ type }) {
  const content = {
    register: {
      eyebrow: 'NEW WORKSPACE',
      title: 'Create an account',
      text: 'Registration is available for authorized Odisha SDG Observatory team members.',
    },
    'forgot-password': {
      eyebrow: 'ACCOUNT RECOVERY',
      title: 'Reset your password',
      text: 'Password recovery is ready for integration with your authorized identity service.',
    },
    privacy: {
      eyebrow: 'DATA & PRIVACY',
      title: 'Privacy',
      text: 'This demo workspace uses frontend-only interactions and does not submit credentials to a server.',
    },
    'help-desk': {
      eyebrow: 'SUPPORT',
      title: 'Help desk',
      text: 'For workspace access or support, contact your Odisha SDG Observatory administrator.',
    },
  }[type]

  return (
    <main className="auth-info-page">
      <section>
        <span className="auth-info-icon"><Leaf size={27} /></span>
        <small>{content.eyebrow}</small>
        <h1>{content.title}</h1>
        <p>{content.text}</p>
        <Link to="/login"><ArrowLeft size={17} /> Back to sign in</Link>
      </section>
    </main>
  )
}
