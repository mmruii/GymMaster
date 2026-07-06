import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'
import { loginUser, resetPassword } from '../services/auth'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function firebaseLoginErrorMsg(code) {
  // Mensaje genérico: no revelar si el email existe
  const generic = [
    'auth/wrong-password',
    'auth/user-not-found',
    'auth/invalid-credential',
    'auth/invalid-email',
  ]
  if (generic.includes(code))
    return 'Email o contraseña incorrectos.'
  return 'No se pudo iniciar sesión. Verificá tu conexión e intentá de nuevo.'
}

export default function Login() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const { user, loading: authLoading } = useAuth()

  const [email,   setEmail]   = useState('')
  const [pass,    setPass]    = useState('')
  const [error,   setError]   = useState(null)
  const [loading, setLoading] = useState(false)

  // Recuperación de contraseña
  const [showReset,        setShowReset]        = useState(false)
  const [resetEmail,       setResetEmail]       = useState('')
  const [resetMsg,         setResetMsg]         = useState(null)
  const [resetError,       setResetError]       = useState(null)
  const [resetLoading,     setResetLoading]     = useState(false)

  // T010 — guard: si ya hay sesión, redirigir
  useEffect(() => {
    if (!authLoading && user) navigate('/home', { replace: true })
  }, [user, authLoading, navigate])

  // --- Login ---
  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    // T013 — validación inline de email
    if (!EMAIL_RE.test(email)) {
      setError('El email no tiene un formato válido.')
      return
    }

    setLoading(true)
    try {
      await loginUser(email, pass)
      // T009 — redirigir al destino original o /home
      const from = location.state?.from?.pathname || '/home'
      navigate(from, { replace: true })
    } catch (err) {
      // T014 + T015 — errores de credenciales y red
      setError(firebaseLoginErrorMsg(err.code))
    } finally {
      setLoading(false)
    }
  }

  // --- Recuperación de contraseña ---
  async function handleReset(e) {
    e.preventDefault()
    setResetError(null)
    setResetMsg(null)

    if (!EMAIL_RE.test(resetEmail)) {
      setResetError('Ingresá un email válido.')
      return
    }

    setResetLoading(true)
    try {
      await resetPassword(resetEmail)
    } catch {
      // ignorar el error para no revelar si el email existe
    } finally {
      setResetLoading(false)
      // T018 — mensaje siempre igual, independiente del resultado
      setResetMsg('Si el email existe, recibirás instrucciones para restablecer tu contraseña.')
    }
  }

  if (authLoading) return null

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '2rem', maxWidth: '400px', margin: '0 auto' }}>
      <h1>Iniciar sesión</h1>

      {!showReset ? (
        <>
          <form onSubmit={handleSubmit} noValidate>
            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="email">Email</label><br />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                style={{ width: '100%', padding: '0.4rem', marginTop: '0.25rem' }}
                required
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="password">Contraseña</label><br />
              <input
                id="password"
                type="password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                autoComplete="current-password"
                style={{ width: '100%', padding: '0.4rem', marginTop: '0.25rem' }}
                required
              />
            </div>

            {error && <p style={{ color: 'red', marginBottom: '1rem' }}>{error}</p>}

            {/* T019 — botón deshabilitado durante envío */}
            <button
              type="submit"
              disabled={loading}
              style={{ padding: '0.5rem 1.5rem', cursor: loading ? 'not-allowed' : 'pointer' }}
            >
              {loading ? 'Ingresando…' : 'Iniciar sesión'}
            </button>
          </form>

          <p style={{ marginTop: '1rem' }}>
            <button
              onClick={() => setShowReset(true)}
              style={{ background: 'none', border: 'none', color: '#0066cc', cursor: 'pointer', padding: 0 }}
            >
              Olvidé mi contraseña
            </button>
          </p>
          <p>
            ¿No tenés cuenta? <a href="/register">Registrate</a>
          </p>
        </>
      ) : (
        /* --- Sección de recuperación de contraseña (T017) --- */
        <div>
          <h2 style={{ fontSize: '1.1rem' }}>Recuperar contraseña</h2>
          {!resetMsg ? (
            <form onSubmit={handleReset} noValidate>
              <div style={{ marginBottom: '1rem' }}>
                <label htmlFor="reset-email">Email de tu cuenta</label><br />
                <input
                  id="reset-email"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  autoComplete="email"
                  style={{ width: '100%', padding: '0.4rem', marginTop: '0.25rem' }}
                  required
                />
              </div>
              {resetError && <p style={{ color: 'red' }}>{resetError}</p>}
              <button
                type="submit"
                disabled={resetLoading}
                style={{ padding: '0.5rem 1.5rem', cursor: resetLoading ? 'not-allowed' : 'pointer' }}
              >
                {resetLoading ? 'Enviando…' : 'Enviar instrucciones'}
              </button>
            </form>
          ) : (
            <p style={{ color: 'green' }}>{resetMsg}</p>
          )}
          <p style={{ marginTop: '1rem' }}>
            <button
              onClick={() => { setShowReset(false); setResetMsg(null) }}
              style={{ background: 'none', border: 'none', color: '#0066cc', cursor: 'pointer', padding: 0 }}
            >
              ← Volver al login
            </button>
          </p>
        </div>
      )}
    </div>
  )
}
