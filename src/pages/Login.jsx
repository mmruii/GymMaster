import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'
import { loginUser, resetPassword } from '../services/auth'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function firebaseLoginErrorMsg(code) {
  const credentialErrors = [
    'auth/wrong-password', 'auth/user-not-found',
    'auth/invalid-credential', 'auth/invalid-email',
  ]
  if (credentialErrors.includes(code)) return 'Email o contraseña incorrectos.'
  if (code === 'auth/operation-not-allowed')
    return 'El inicio de sesión con email no está habilitado. Activalo en Firebase Console → Authentication → Sign-in method.'
  if (code === 'auth/too-many-requests')
    return 'Demasiados intentos fallidos. Esperá unos minutos e intentá de nuevo.'
  if (code === 'auth/network-request-failed')
    return 'Error de red. Verificá tu conexión e intentá de nuevo.'
  return `No se pudo iniciar sesión. (${code ?? 'error desconocido'})`
}

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, loading: authLoading } = useAuth()

  const [email,   setEmail]   = useState('')
  const [pass,    setPass]    = useState('')
  const [error,   setError]   = useState(null)
  const [loading, setLoading] = useState(false)

  const [showReset,    setShowReset]    = useState(false)
  const [resetEmail,   setResetEmail]   = useState('')
  const [resetMsg,     setResetMsg]     = useState(null)
  const [resetError,   setResetError]   = useState(null)
  const [resetLoading, setResetLoading] = useState(false)

  useEffect(() => {
    if (!authLoading && user) navigate('/home', { replace: true })
  }, [user, authLoading, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!EMAIL_RE.test(email)) { setError('El email no tiene un formato válido.'); return }
    setLoading(true)
    try {
      await loginUser(email, pass)
      const from = location.state?.from?.pathname || '/home'
      navigate(from, { replace: true })
    } catch (err) {
      setError(firebaseLoginErrorMsg(err.code))
    } finally {
      setLoading(false)
    }
  }

  async function handleReset(e) {
    e.preventDefault()
    setResetError(null); setResetMsg(null)
    if (!EMAIL_RE.test(resetEmail)) { setResetError('Ingresá un email válido.'); return }
    setResetLoading(true)
    try { await resetPassword(resetEmail) } catch {}
    finally {
      setResetLoading(false)
      setResetMsg('Si el email existe, recibirás instrucciones para restablecer tu contraseña.')
    }
  }

  if (authLoading) return null

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        {!showReset ? (
          <>
            <h1>Bienvenido</h1>
            <p className="auth-subtitle">Iniciá sesión para continuar</p>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="email">Email</label>
                <input id="email" type="email" className="form-input" value={email}
                  onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="tu@email.com" />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="password">Contraseña</label>
                <input id="password" type="password" className="form-input" value={pass}
                  onChange={e => setPass(e.target.value)} autoComplete="current-password" placeholder="••••••••" />
              </div>

              {error && <div className="alert alert-error">{error}</div>}

              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? 'Ingresando…' : 'Iniciar sesión'}
              </button>
            </form>

            <div className="auth-footer" style={{ marginTop: '.75rem' }}>
              <button className="link-btn" onClick={() => setShowReset(true)}>
                Olvidé mi contraseña
              </button>
            </div>
            <div className="auth-footer">
              ¿No tenés cuenta? <a href="/register">Registrate</a>
            </div>
          </>
        ) : (
          <>
            <h1>Recuperar contraseña</h1>
            <p className="auth-subtitle">Te enviaremos instrucciones a tu email</p>

            {!resetMsg ? (
              <form onSubmit={handleReset} noValidate>
                <div className="form-group">
                  <label className="form-label" htmlFor="reset-email">Email de tu cuenta</label>
                  <input id="reset-email" type="email" className="form-input" value={resetEmail}
                    onChange={e => setResetEmail(e.target.value)} autoComplete="email" placeholder="tu@email.com" />
                </div>
                {resetError && <div className="alert alert-error">{resetError}</div>}
                <button type="submit" className="btn btn-primary btn-full" disabled={resetLoading}>
                  {resetLoading ? 'Enviando…' : 'Enviar instrucciones'}
                </button>
              </form>
            ) : (
              <div className="alert alert-success">{resetMsg}</div>
            )}

            <div className="auth-footer">
              <button className="link-btn" onClick={() => { setShowReset(false); setResetMsg(null) }}>
                ← Volver al login
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
