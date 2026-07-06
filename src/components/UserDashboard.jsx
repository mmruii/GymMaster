import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth }     from '../hooks/useAuth.jsx'
import { getUserSummary } from '../services/stats'

export default function UserDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [summary,  setSummary]  = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)

  useEffect(() => {
    getUserSummary(user.uid)
      .then(setSummary)
      .catch(() => setError('No se pudo cargar el resumen.'))
      .finally(() => setLoading(false))
  }, [user.uid])

  return (
    <div>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Rol:</strong> usuario</p>

      <hr style={{ margin: '1rem 0' }} />

      {loading && <p>Cargando resumen…</p>}

      {error && <p style={{ color: 'orange' }}>{error}</p>}

      {!loading && !error && summary && (
        <>
          <p><strong>Total de rutinas:</strong> {summary.totalRutinas}</p>

          {summary.totalRutinas === 0 ? (
            <div style={{ textAlign: 'center', padding: '1rem', color: '#888' }}>
              <p>Todavía no tenés rutinas.</p>
              <button onClick={() => navigate('/rutinas')}>Crear primera rutina</button>
            </div>
          ) : (
            <>
              {summary.ultimaRutina && (
                <p>
                  <strong>Última rutina modificada:</strong> {summary.ultimaRutina.nombre}
                </p>
              )}
              <button onClick={() => navigate('/rutinas')} style={{ marginTop: '0.5rem' }}>
                Mis Rutinas →
              </button>
            </>
          )}
        </>
      )}
    </div>
  )
}
