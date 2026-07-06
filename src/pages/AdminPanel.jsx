import { useState, useEffect, useCallback } from 'react'
import { useAuth }    from '../hooks/useAuth.jsx'
import Navbar         from '../components/Navbar.jsx'
import UserRow        from '../components/UserRow.jsx'
import { getUsers, changeUserRole } from '../services/admin'

export default function AdminPanel() {
  const { user } = useAuth()
  const [users,    setUsers]    = useState([])
  const [lastDoc,  setLastDoc]  = useState(null)
  const [hasMore,  setHasMore]  = useState(false)
  const [loading,  setLoading]  = useState(true)
  const [loadMore, setLoadMore] = useState(false)
  const [error,    setError]    = useState(null)
  const [roleMsg,  setRoleMsg]  = useState(null)

  const load = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const r = await getUsers()
      setUsers(r.users); setLastDoc(r.lastDoc); setHasMore(r.hasMore)
    } catch (err) { setError(`No se pudo cargar la lista. ${err.message}`) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  async function handleLoadMore() {
    setLoadMore(true)
    try {
      const r = await getUsers(lastDoc)
      setUsers(p => [...p, ...r.users]); setLastDoc(r.lastDoc); setHasMore(r.hasMore)
    } catch (err) { setError(err.message) }
    finally { setLoadMore(false) }
  }

  async function handleRoleChange(uid, newRole) {
    setRoleMsg(null); setError(null)
    try {
      await changeUserRole(uid, newRole)
      setUsers(p => p.map(u => u.uid === uid ? { ...u, rol: newRole } : u))
      setRoleMsg('Rol actualizado. El cambio toma efecto cuando el usuario recargue la página.')
    } catch (err) { setError(`No se pudo cambiar el rol. ${err.message}`) }
  }

  return (
    <>
      <Navbar />
      <div className="page-wide">
        <div className="page-header"><h1>Panel de Administración</h1></div>

        {roleMsg && <div className="alert alert-success">{roleMsg}</div>}
        {error   && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <p className="loading">Cargando usuarios…</p>
        ) : (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Email</th><th>Rol</th><th>Fecha alta</th><th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <UserRow key={u.uid} usuario={u} currentUid={user.uid} onRoleChange={handleRoleChange} />
                  ))}
                </tbody>
              </table>
            </div>
            {hasMore && (
              <div style={{ padding: '1rem', borderTop: '1px solid var(--border)' }}>
                <button className="btn btn-outline btn-sm" onClick={handleLoadMore} disabled={loadMore}>
                  {loadMore ? 'Cargando…' : 'Cargar más'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  )
}
