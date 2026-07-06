import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate }  from 'react-router-dom'
import { doc, getDoc }             from 'firebase/firestore'
import { db }                      from '../firebase'
import { useAuth }                 from '../hooks/useAuth.jsx'
import Navbar                      from '../components/Navbar.jsx'
import EjercicioForm               from '../components/EjercicioForm.jsx'
import EjercicioCard               from '../components/EjercicioCard.jsx'
import { getEjercicios, createEjercicio, updateEjercicio, deleteEjercicio } from '../services/ejercicios'

export default function RutinaDetalle() {
  const { rutinaId }  = useParams()
  const navigate      = useNavigate()
  const { user, role } = useAuth()

  const [rutina,       setRutina]      = useState(null)
  const [ejercicios,   setEjercicios]  = useState([])
  const [loadingPage,  setLoadingPage] = useState(true)
  const [loadingList,  setLoadingList] = useState(false)
  const [pageError,    setPageError]   = useState(null)
  const [listError,    setListError]   = useState(null)
  const [showForm,     setShowForm]    = useState(false)

  // ownerUid: uid del propietario de esta rutina
  const ownerUid = rutina?.uid || null
  const isOwner  = user?.uid === ownerUid
  const isAdmin  = role === 'admin'

  // Cargar rutina
  useEffect(() => {
    if (!user) return
    const guessUid = user.uid // fallback; se corrige si la rutina tiene uid propio

    // Buscar primero en el propio usuario; si admin, puede ser ajena
    async function load() {
      setLoadingPage(true)
      setPageError(null)
      try {
        // Intentar como propietario
        let snap = await getDoc(doc(db, 'usuarios', user.uid, 'rutinas', rutinaId))
        if (!snap.exists() && isAdmin) {
          // Admin: no sabemos el ownerUid desde la URL; mostrar error genérico
          setPageError('No se encontró la rutina. Accedé desde la lista de rutinas.')
          return
        }
        if (!snap.exists()) {
          setPageError('La rutina no existe o no tenés permiso para verla.')
          return
        }
        setRutina({ id: snap.id, ...snap.data() })
      } catch (err) {
        setPageError(`Error al cargar la rutina. ${err.message}`)
      } finally {
        setLoadingPage(false)
      }
    }
    load()
  }, [rutinaId, user, isAdmin])

  const loadEjercicios = useCallback(async () => {
    if (!ownerUid) return
    setLoadingList(true)
    setListError(null)
    try {
      const data = await getEjercicios(ownerUid, rutinaId)
      setEjercicios(data)
    } catch (err) {
      setListError(`No se pudieron cargar los ejercicios. ${err.message}`)
    } finally {
      setLoadingList(false)
    }
  }, [ownerUid, rutinaId])

  useEffect(() => {
    if (ownerUid) loadEjercicios()
  }, [ownerUid, loadEjercicios])

  async function handleCreate(data) {
    await createEjercicio(ownerUid, rutinaId, data)
    setShowForm(false)
    loadEjercicios()
  }

  async function handleUpdate(ejercicioId, data) {
    await updateEjercicio(ownerUid, rutinaId, ejercicioId, data)
    loadEjercicios()
  }

  async function handleDelete(ejercicioId) {
    await deleteEjercicio(ownerUid, rutinaId, ejercicioId)
    loadEjercicios()
  }

  if (loadingPage) return <><Navbar /><main style={{ padding: '2rem' }}>Cargando…</main></>
  if (pageError)   return <><Navbar /><main style={{ padding: '2rem' }}><p style={{ color: 'red' }}>{pageError}</p><button onClick={() => navigate('/rutinas')}>← Volver</button></main></>

  return (
    <>
      <Navbar />
      <main style={{ padding: '2rem', maxWidth: '640px', margin: '0 auto' }}>
        <button onClick={() => navigate('/rutinas')} style={{ marginBottom: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: '#0066cc' }}>
          ← Mis rutinas
        </button>

        <h1>{rutina.nombre}</h1>
        {rutina.descripcion && <p style={{ color: '#555' }}>{rutina.descripcion}</p>}

        <hr style={{ margin: '1rem 0' }} />
        <h2>Ejercicios</h2>

        {/* Botón agregar — solo para el propietario */}
        {isOwner && !showForm && (
          <button onClick={() => setShowForm(true)} style={{ marginBottom: '1rem' }}>
            + Agregar ejercicio
          </button>
        )}

        {showForm && (
          <EjercicioForm
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
          />
        )}

        {loadingList && <p>Cargando ejercicios…</p>}

        {listError && (
          <div>
            <p style={{ color: 'red' }}>{listError}</p>
            <button onClick={loadEjercicios}>Reintentar</button>
          </div>
        )}

        {!loadingList && !listError && ejercicios.length === 0 && (
          <p style={{ color: '#888' }}>No hay ejercicios en esta rutina todavía.</p>
        )}

        {ejercicios.map((ej) => (
          <EjercicioCard
            key={ej.id}
            ejercicio={ej}
            ownerUid={ownerUid}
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
