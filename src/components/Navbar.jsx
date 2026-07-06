import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'
import { logoutUser } from '../services/auth'

export default function Navbar() {
  const { user } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logoutUser()
    navigate('/login', { replace: true })
  }

  if (!user) return null

  return (
    <nav style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '0.75rem 2rem', background: '#1a1a2e', color: '#fff',
    }}>
      <span style={{ fontWeight: 'bold' }}>GymMaster</span>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <span style={{ fontSize: '0.875rem', opacity: 0.7 }}>{user.email}</span>
        <button
          onClick={handleLogout}
          style={{
            padding: '0.35rem 1rem', cursor: 'pointer',
            background: 'transparent', color: '#fff',
            border: '1px solid rgba(255,255,255,0.4)', borderRadius: '4px',
          }}
        >
          Cerrar sesión
        </button>
      </div>
    </nav>
  )
}
