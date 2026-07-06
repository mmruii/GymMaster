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

  const loadUsers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await getUsers()
      setUsers(result.users)
      setLastDoc(result.lastDoc)
      setHasMore(result.hasMore)
    } catch (err) {
      setError(`No se pudo cargar la lista de usuarios. ${err.message}`)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadUsers() }, [loadUsers])

  async function handleLoadMore() {
    setLoadMore(true)
    try {
      const result = await getUsers(lastDoc)
      setUsers((prev) => [...prev, ...result.users])
      setLastDoc(result.lastDoc)
      setHasMore(result.hasMore)
    } catch (err) {
      setError(`Error al cargar más usuarios. ${err.message}`)
    } finally {
      setLoadMore(false)
    }
  }

  async function handleRoleChange(targetUid, newRole) {
    setRoleMsg(null)
    try {
      await changeUserRole(targetUid, newRole)
      // Actualizar el rol en el estado local sin recargar
      setUsers((prev) =>
        prev.map((u) => u.uid === targetUid ? { ...u, rol: newRole } : u)
      )
      setRoleMsg('Rol actualizado. El cambio tomará efecto en el próximo inicio de sesión del usuario.')
    } catch (err) {
      setError(`No se pudo cambiar el rol. ${err.message}`)
    }
  }

  return (
    <>
      <Navbar />
      <main style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
        <h1>Panel de Administración</h1>

        {roleMsg && <p style={{ color: 'green', marginBottom: '1rem' }}>{roleMsg}</p>}
        {error   && <p style={{ color: 'red',   marginBottom: '1rem' }}>{error}</p>}

        {loading ? (
          <p>Cargando usuarios…</p>
        ) : (
          <>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #ddd', textAlign: 'left' }}>
                  <th style={{ padding: '0.5rem' }}>Email</th>
                  <th style={{ padding: '0.5rem' }}>Rol</th>
                  <th style={{ padding: '0.5rem' }}>Fecha alta</th>
                  <th style={{ padding: '0.5rem' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <UserRow
                    key={u.uid}
                    usuario={u}
                    currentUid={user.uid}
                    onRoleChange={handleRoleChange}
                  />
                ))}
              </tbody>
            </table>

            {hasMore && (
              <button
                onClick={handleLoadMore}
                disabled={loadMore}
                style={{ marginTop: '1rem' }}
              >
                {loadMore ? 'Cargando…' : 'Cargar más'}
              </button>
            )}
          </>
        )}
      </main>
    </>
  )
}
