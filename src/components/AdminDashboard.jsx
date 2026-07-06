import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth }     from '../hooks/useAuth.jsx'
import { getGlobalStats } from '../services/stats'

export default function AdminDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    getGlobalStats()
      .then(setStats)
      .catch(() => setError('No se pudieron cargar las estadísticas.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Rol:</strong> admin</p>

      <hr style={{ margin: '1rem 0' }} />
      <h2>Estadísticas globales</h2>

      {loading && <p>Cargando estadísticas…</p>}
      {error   && <p style={{ color: 'orange' }}>{error}</p>}

      {!loading && !error && stats && (
        <>
          <p><strong>Usuarios registrados:</strong> {stats.totalUsuarios}</p>
          <p><strong>Rutinas en la plataforma:</strong> {stats.totalRutinas}</p>
        </>
      )}

      <hr style={{ margin: '1rem 0' }} />
      <button onClick={() => navigate('/admin')} style={{ marginTop: '0.5rem' }}>
        Panel de administración →
      </button>
    </div>
  )
}
