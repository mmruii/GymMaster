import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'
import { registerUser, createUserDocument } from '../services/auth'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(email, password, confirm) {
  if (!EMAIL_RE.test(email))          return 'El email no tiene un formato válido.'
  if (password.length < 6)            return 'La contraseña debe tener al menos 6 caracteres.'
  if (password !== confirm)           return 'Las contraseñas no coinciden.'
  return null
}

function firebaseErrorMsg(code) {
  if (code === 'auth/email-already-in-use')
    return 'El email ingresado no está disponible. Intentá con otro o iniciá sesión.'
  return 'No se pudo completar el registro. Verificá tu conexión e intentá de nuevo.'
}

export default function Register() {
  const navigate        = useNavigate()
  const { user, loading: authLoading } = useAuth()

  const [email,   setEmail]   = useState('')
  const [pass,    setPass]    = useState('')
  const [confirm, setConfirm] = useState('')
  const [error,   setError]   = useState(null)
  const [loading, setLoading] = useState(false)

  // T013 — guard: si ya hay sesión, redirigir a /home
  useEffect(() => {
    if (!authLoading && user) navigate('/home', { replace: true })
  }, [user, authLoading, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    // T014–T016 — validaciones inline (sin llamada a Firebase)
    const validationError = validate(email, pass, confirm)
    if (validationError) { setError(validationError); return }

    setLoading(true)
    try {
      // T012 — registro en Auth + escritura Firestore
      const { user: newUser } = await registerUser(email, pass)
      await createUserDocument(newUser)
      navigate('/home', { replace: true })
    } catch (err) {
      // T017 — email duplicado / T018 — red / T019 — fallo Firestore
      if (err.message?.startsWith('No se pudo guardar')) {
        setError(err.message)
      } else {
        setError(firebaseErrorMsg(err.code))
      }
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) return null

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '2rem', maxWidth: '400px', margin: '0 auto' }}>
      <h1>Crear cuenta</h1>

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
            autoComplete="new-password"
            style={{ width: '100%', padding: '0.4rem', marginTop: '0.25rem' }}
            required
          />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="confirm">Confirmar contraseña</label><br />
          <input
            id="confirm"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            style={{ width: '100%', padding: '0.4rem', marginTop: '0.25rem' }}
            required
          />
        </div>

        {/* T014–T019 — mensajes de error inline */}
        {error && (
          <p style={{ color: 'red', marginBottom: '1rem' }}>{error}</p>
        )}

        {/* T020 — botón deshabilitado durante envío */}
        <button
          type="submit"
          disabled={loading}
          style={{ padding: '0.5rem 1.5rem', cursor: loading ? 'not-allowed' : 'pointer' }}
        >
          {loading ? 'Registrando…' : 'Crear cuenta'}
        </button>
      </form>

      <p style={{ marginTop: '1rem' }}>
        ¿Ya tenés cuenta? <a href="/login">Iniciá sesión</a>
      </p>
    </div>
  )
}
