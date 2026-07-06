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
      <div style={{ marginBottom: '1.5rem' }}>
        <p style={{ fontSize: '.8125rem', color: 'var(--text-3)', marginBottom: '.25rem' }}>Cuenta</p>
        <p style={{ fontWeight: 600, color: 'var(--text)', margin: 0 }}>{user.email}</p>
        <span className="badge badge-red" style={{ marginTop: '.4rem' }}>admin</span>
      </div>

      <hr className="divider" />
      <p className="section-title">Estadísticas globales</p>

      {loading && <p className="loading">Cargando…</p>}
      {error   && <div className="alert alert-error">{error}</div>}

      {!loading && !error && stats && (
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-label">Usuarios registrados</div>
            <div className="stat-value">{stats.totalUsuarios ?? '—'}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Rutinas en la plataforma</div>
            <div className="stat-value">{stats.totalRutinas ?? '—'}</div>
          </div>
        </div>
      )}

      <hr className="divider" />
      <button className="btn btn-primary" onClick={() => navigate('/admin')}>
        Panel de administración →
      </button>
    </div>
  )
}
