import { useNavigate, Link } from 'react-router-dom'
import { useAuth }   from '../hooks/useAuth.jsx'
import { logoutUser } from '../services/auth'

const navStyle = {
  background: 'var(--nav)',
  borderBottom: '1px solid var(--nav-border)',
  padding: '0 1.5rem',
  height: '56px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  position: 'sticky',
  top: 0,
  zIndex: 100,
}
const logoStyle = {
  color: '#fff',
  fontWeight: 700,
  fontSize: '1.05rem',
  textDecoration: 'none',
  letterSpacing: '.02em',
}
const rightStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '1rem',
}
const emailStyle = {
  fontSize: '.8125rem',
  color: 'rgba(255,255,255,.45)',
}
const logoutBtnStyle = {
  background: 'rgba(255,255,255,.08)',
  border: '1px solid rgba(255,255,255,.12)',
  color: 'rgba(255,255,255,.75)',
  borderRadius: 'var(--radius-sm)',
  padding: '.35rem .85rem',
  fontSize: '.8125rem',
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'background .15s',
}

export default function Navbar() {
  const { user, role } = useAuth()
  const navigate = useNavigate()

  if (!user) return null

  async function handleLogout() {
    await logoutUser()
    navigate('/login', { replace: true })
  }

  return (
    <nav style={navStyle}>
      <Link to="/home" style={logoStyle}>⚡ GymMaster</Link>
      <div style={rightStyle}>
        <Link to="/rutinas" style={{ ...emailStyle, color: 'rgba(255,255,255,.55)', fontSize: '.8rem' }}>Rutinas</Link>
        {role === 'admin' && (
          <Link to="/admin" style={{ ...emailStyle, color: 'rgba(255,255,255,.55)', fontSize: '.8rem' }}>Admin</Link>
        )}
        <span style={emailStyle}>{user.email}</span>
        <button style={logoutBtnStyle} onClick={handleLogout}>Salir</button>
      </div>
    </nav>
  )
}
