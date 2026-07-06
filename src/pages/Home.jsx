import { useAuth }         from '../hooks/useAuth.jsx'
import Navbar              from '../components/Navbar.jsx'
import UserDashboard       from '../components/UserDashboard.jsx'
import AdminDashboard      from '../components/AdminDashboard.jsx'

export default function Home() {
  const { role, loading } = useAuth()

  if (loading) return <><Navbar /><main style={{ padding: '2rem' }}>Cargando…</main></>

  return (
    <>
      <Navbar />
      <main style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
        <h1>Dashboard</h1>
        {role === 'admin' ? <AdminDashboard /> : <UserDashboard />}
      </main>
    </>
  )
}
