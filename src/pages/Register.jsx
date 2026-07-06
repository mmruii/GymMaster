import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'
import { registerUser, createUserDocument } from '../services/auth'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(email, password, confirm) {
  if (!EMAIL_RE.test(email))   return 'El email no tiene un formato válido.'
  if (password.length < 6)     return 'La contraseña debe tener al menos 6 caracteres.'
  if (password !== confirm)    return 'Las contraseñas no coinciden.'
  return null
}

function firebaseErrorMsg(code) {
  if (code === 'auth/email-already-in-use')
    return 'El email ingresado no está disponible. Intentá con otro o iniciá sesión.'
  if (code === 'auth/operation-not-allowed')
    return 'El registro con email/contraseña no está habilitado. Activalo en Firebase Console → Authentication → Sign-in method → Email/Password.'
  if (code === 'auth/network-request-failed')
    return 'Error de red. Verificá tu conexión e intentá de nuevo.'
  if (code === 'auth/weak-password')
    return 'La contraseña es muy débil. Usá al menos 6 caracteres.'
  return `No se pudo completar el registro. (código: ${code ?? 'desconocido'})`
}

export default function Register() {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()

  const [email,   setEmail]   = useState('')
  const [pass,    setPass]    = useState('')
  const [confirm, setConfirm] = useState('')
  const [error,   setError]   = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!authLoading && user) navigate('/home', { replace: true })
  }, [user, authLoading, navigate])

  async function handleSubmit(e) {
    e.preventDefault(); setError(null)
    const validationError = validate(email, pass, confirm)
    if (validationError) { setError(validationError); return }
    setLoading(true)
    try {
      const { user: newUser } = await registerUser(email, pass)
      await createUserDocument(newUser)
      navigate('/home', { replace: true })
    } catch (err) {
      if (err.message?.startsWith('No se pudo guardar')) setError(err.message)
      else setError(firebaseErrorMsg(err.code))
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) return null

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h1>Crear cuenta</h1>
        <p className="auth-subtitle">Completá tus datos para registrarte</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email</label>
            <input id="email" type="email" className="form-input" value={email}
              onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="tu@email.com" />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="password">Contraseña</label>
            <input id="password" type="password" className="form-input" value={pass}
              onChange={e => setPass(e.target.value)} autoComplete="new-password" placeholder="Mínimo 6 caracteres" />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="confirm">Confirmar contraseña</label>
            <input id="confirm" type="password" className="form-input" value={confirm}
              onChange={e => setConfirm(e.target.value)} autoComplete="new-password" placeholder="Repetí la contraseña" />
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
        </form>

        <div className="auth-footer">
          ¿Ya tenés cuenta? <a href="/login">Iniciá sesión</a>
        </div>
      </div>
    </div>
  )
}
