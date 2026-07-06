import { useAuth }    from '../hooks/useAuth.jsx'
import Navbar         from '../components/Navbar.jsx'
import UserDashboard  from '../components/UserDashboard.jsx'
import AdminDashboard from '../components/AdminDashboard.jsx'

export default function Home() {
  const { role, loading } = useAuth()
  if (loading) return <><Navbar /><p className="loading" style={{ padding: '2rem' }}>Cargando…</p></>
  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-header"><h1>Dashboard</h1></div>
        <div className="card" style={{ padding: '2rem' }}>
          {role === 'admin' ? <AdminDashboard /> : <UserDashboard />}
        </div>
      </div>
    </>
  )
}
