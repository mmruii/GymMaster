import { useState, useEffect, useCallback } from 'react'
import { useAuth }       from '../hooks/useAuth.jsx'
import { useLocation }   from 'react-router-dom'
import Navbar            from '../components/Navbar.jsx'
import RutinaForm        from '../components/RutinaForm.jsx'
import RutinaCard        from '../components/RutinaCard.jsx'
import { getRutinas, createRutina, updateRutina, deleteRutina } from '../services/rutinas'
import { getUsers }      from '../services/admin'

export default function Rutinas() {
  const { user, role } = useAuth()
  const location       = useLocation()
  const isAdmin = role === 'admin'

  // Para admin: lista de usuarios y uid seleccionado
  // T020 — pre-seleccionar si viene desde AdminPanel
  const preSelected = location.state?.selectedUserId ?? null
  const [users,       setUsers]       = useState([])
  const [selectedUid, setSelectedUid] = useState(isAdmin ? preSelected : null)

  // Listado de rutinas
  const [rutinas,     setRutinas]     = useState([])
  const [loadingList, setLoadingList] = useState(false)
  const [listError,   setListError]   = useState(null)

  // Vista de formulario de creación
  const [showForm, setShowForm] = useState(false)

  // uid del que se están mostrando rutinas
  const targetUid = isAdmin ? selectedUid : user?.uid

  // Cargar lista de usuarios para admin
  useEffect(() => {
    if (!isAdmin) return
    getUsers()
      .then(setUsers)
      .catch(() => {/* sin acceso = no admin real */})
  }, [isAdmin])

  const loadRutinas = useCallback(async () => {
    if (!targetUid) return
    setLoadingList(true)
    setListError(null)
    try {
      const data = await getRutinas(targetUid)
      setRutinas(data)
    } catch (err) {
      setListError(`No se pudieron cargar las rutinas. ${err.message}`)
    } finally {
      setLoadingList(false)
    }
  }, [targetUid])

  useEffect(() => {
    loadRutinas()
  }, [loadRutinas])

  async function handleCreate(data) {
    await createRutina(user.uid, data)
    setShowForm(false)
    loadRutinas()
  }

  async function handleUpdate(rutinaId, data) {
    await updateRutina(targetUid, rutinaId, data)
    loadRutinas()
  }

  async function handleDelete(rutinaId) {
    await deleteRutina(targetUid, rutinaId)
    loadRutinas()
  }

  return (
    <>
      <Navbar />
      <main style={{ padding: '2rem', maxWidth: '640px', margin: '0 auto' }}>
        <h1>Rutinas</h1>

        {/* Selector de usuario para admin */}
        {isAdmin && (
          <div style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="user-select"><strong>Ver rutinas de:</strong></label><br />
            <select
              id="user-select"
              value={selectedUid || ''}
              onChange={(e) => setSelectedUid(e.target.value || null)}
              style={{ marginTop: '0.25rem', padding: '0.4rem', minWidth: '240px' }}
            >
              <option value="">— Seleccioná un usuario —</option>
              {users.map((u) => (
                <option key={u.uid} value={u.uid}>{u.email}</option>
              ))}
            </select>
          </div>
        )}

        {/* Instrucción inicial admin sin selección */}
        {isAdmin && !selectedUid && (
          <p style={{ color: '#666' }}>Seleccioná un usuario para ver sus rutinas.</p>
        )}

        {/* Botón nueva rutina (solo para el propietario) */}
        {!isAdmin && !showForm && (
          <button onClick={() => setShowForm(true)} style={{ marginBottom: '1rem' }}>
            + Nueva rutina
          </button>
        )}

        {/* Formulario de creación */}
        {showForm && (
          <RutinaForm
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
          />
        )}

        {/* Estado de carga */}
        {loadingList && <p>Cargando rutinas…</p>}

        {/* Error de carga con reintento */}
        {listError && (
          <div>
            <p style={{ color: 'red' }}>{listError}</p>
            <button onClick={loadRutinas}>Reintentar</button>
          </div>
        )}

        {/* Estado vacío */}
        {!loadingList && !listError && targetUid && rutinas.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>
            <p>No hay rutinas todavía.</p>
            {!isAdmin && (
              <button onClick={() => setShowForm(true)}>Crear primera rutina</button>
            )}
          </div>
        )}

        {/* Listado */}
        {rutinas.map((rutina) => (
          <RutinaCard
            key={rutina.id}
            rutina={rutina}
            ownerUid={targetUid}
            currentUid={user.uid}
            currentRole={role}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        ))}
      </main>
    </>
  )
}
