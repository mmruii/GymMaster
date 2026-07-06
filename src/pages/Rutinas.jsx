import { useState, useEffect, useCallback } from 'react'
import { useAuth }     from '../hooks/useAuth.jsx'
import { useLocation } from 'react-router-dom'
import Navbar          from '../components/Navbar.jsx'
import RutinaForm      from '../components/RutinaForm.jsx'
import RutinaCard      from '../components/RutinaCard.jsx'
import { getRutinas, createRutina, updateRutina, deleteRutina } from '../services/rutinas'
import { getUsers }    from '../services/admin'

export default function Rutinas() {
  const { user, role } = useAuth()
  const location = useLocation()
  const isAdmin  = role === 'admin'

  const preSelected = location.state?.selectedUserId ?? null
  const [users,       setUsers]       = useState([])
  const [selectedUid, setSelectedUid] = useState(isAdmin ? preSelected : null)
  const [rutinas,     setRutinas]     = useState([])
  const [loading,     setLoading]     = useState(false)
  const [listError,   setListError]   = useState(null)
  const [showForm,    setShowForm]    = useState(false)

  const targetUid = isAdmin ? selectedUid : user?.uid

  useEffect(() => {
    if (!isAdmin) return
    getUsers().then(r => setUsers(r.users)).catch(() => {})
  }, [isAdmin])

  const loadRutinas = useCallback(async () => {
    if (!targetUid) return
    setLoading(true); setListError(null)
    try { setRutinas(await getRutinas(targetUid)) }
    catch (err) { setListError(`No se pudieron cargar las rutinas. ${err.message}`) }
    finally { setLoading(false) }
  }, [targetUid])

  useEffect(() => { loadRutinas() }, [loadRutinas])

  async function handleCreate(data) { await createRutina(user.uid, data); setShowForm(false); loadRutinas() }
  async function handleUpdate(id, data) { await updateRutina(targetUid, id, data); loadRutinas() }
  async function handleDelete(id) { await deleteRutina(targetUid, id); loadRutinas() }

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-header">
          <h1>Rutinas</h1>
          {!isAdmin && !showForm && (
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Nueva rutina</button>
          )}
        </div>

        {isAdmin && (
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">Ver rutinas de usuario</label>
            <select className="form-select" value={selectedUid || ''}
              onChange={e => setSelectedUid(e.target.value || null)}>
              <option value="">— Seleccioná un usuario —</option>
              {users.map(u => <option key={u.uid} value={u.uid}>{u.email}</option>)}
            </select>
          </div>
        )}

        {isAdmin && !selectedUid && (
          <div className="empty-state"><p>Seleccioná un usuario para ver sus rutinas.</p></div>
        )}

        {showForm && <RutinaForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />}

        {loading && <p className="loading">Cargando rutinas…</p>}

        {listError && (
          <div className="alert alert-error">
            {listError} <button className="link-btn" onClick={loadRutinas} style={{ marginLeft: '.5rem' }}>Reintentar</button>
          </div>
        )}

        {!loading && !listError && targetUid && rutinas.length === 0 && (
          <div className="empty-state">
            <p>No hay rutinas todavía.</p>
            {!isAdmin && <button className="btn btn-primary" onClick={() => setShowForm(true)}>Crear primera rutina</button>}
          </div>
        )}

        {rutinas.map(r => (
          <RutinaCard key={r.id} rutina={r}
            ownerUid={targetUid} currentUid={user.uid} currentRole={role}
            onUpdate={handleUpdate} onDelete={handleDelete} />
        ))}
      </div>
    </>
  )
}
