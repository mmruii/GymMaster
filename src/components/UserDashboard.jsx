import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth }     from '../hooks/useAuth.jsx'
import { getUserSummary } from '../services/stats'

export default function UserDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    getUserSummary(user.uid)
      .then(setSummary)
      .catch(() => setError('No se pudo cargar el resumen.'))
      .finally(() => setLoading(false))
  }, [user.uid])

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <p style={{ fontSize: '.8125rem', color: 'var(--text-3)', marginBottom: '.25rem' }}>Cuenta</p>
        <p style={{ fontWeight: 600, color: 'var(--text)', margin: 0 }}>{user.email}</p>
        <span className="badge badge-purple" style={{ marginTop: '.4rem' }}>usuario</span>
      </div>

      <hr className="divider" />
      <p className="section-title">Resumen</p>

      {loading && <p className="loading">Cargando…</p>}
      {error   && <div className="alert alert-error">{error}</div>}

      {!loading && !error && summary && (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-label">Mis rutinas</div>
              <div className="stat-value">{summary.totalRutinas}</div>
            </div>
            {summary.ultimaRutina && (
              <div className="stat-card" style={{ gridColumn: 'span 2' }}>
                <div className="stat-label">Última modificada</div>
                <div style={{ fontWeight: 600, fontSize: '1rem', marginTop: '.25rem' }}>
                  {summary.ultimaRutina.nombre}
                </div>
              </div>
            )}
          </div>

          {summary.totalRutinas === 0 ? (
            <div className="empty-state">
              <p>Todavía no tenés rutinas creadas.</p>
              <button className="btn btn-primary" onClick={() => navigate('/rutinas')}>
                Crear primera rutina
              </button>
            </div>
          ) : (
            <button className="btn btn-outline" onClick={() => navigate('/rutinas')}>
              Ver mis rutinas →
            </button>
          )}
        </>
      )}
    </div>
  )
}
