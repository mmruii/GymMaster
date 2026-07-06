import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { doc, getDoc }            from 'firebase/firestore'
import { db }                     from '../firebase'
import { useAuth }                from '../hooks/useAuth.jsx'
import Navbar                     from '../components/Navbar.jsx'
import EjercicioForm              from '../components/EjercicioForm.jsx'
import EjercicioCard              from '../components/EjercicioCard.jsx'
import { getEjercicios, createEjercicio, updateEjercicio, deleteEjercicio } from '../services/ejercicios'

export default function RutinaDetalle() {
  const { rutinaId } = useParams()
  const navigate     = useNavigate()
  const { user, role } = useAuth()

  const [rutina,      setRutina]      = useState(null)
  const [ejercicios,  setEjercicios]  = useState([])
  const [loadingPage, setLoadingPage] = useState(true)
  const [loadingList, setLoadingList] = useState(false)
  const [pageError,   setPageError]   = useState(null)
  const [listError,   setListError]   = useState(null)
  const [showForm,    setShowForm]    = useState(false)

  const ownerUid = rutina?.uid || null
  const isOwner  = user?.uid === ownerUid

  useEffect(() => {
    if (!user) return
    async function load() {
      setLoadingPage(true); setPageError(null)
      try {
        const snap = await getDoc(doc(db, 'usuarios', user.uid, 'rutinas', rutinaId))
        if (!snap.exists()) { setPageError('La rutina no existe o no tenés permiso para verla.'); return }
        setRutina({ id: snap.id, ...snap.data() })
      } catch (err) { setPageError(`Error al cargar la rutina. ${err.message}`) }
      finally { setLoadingPage(false) }
    }
    load()
  }, [rutinaId, user])

  const loadEjercicios = useCallback(async () => {
    if (!ownerUid) return
    setLoadingList(true); setListError(null)
    try { setEjercicios(await getEjercicios(ownerUid, rutinaId)) }
    catch (err) { setListError(`No se pudieron cargar los ejercicios. ${err.message}`) }
    finally { setLoadingList(false) }
  }, [ownerUid, rutinaId])

  useEffect(() => { if (ownerUid) loadEjercicios() }, [ownerUid, loadEjercicios])

  async function handleCreate(data) { await createEjercicio(ownerUid, rutinaId, data); setShowForm(false); loadEjercicios() }
  async function handleUpdate(id, data) { await updateEjercicio(ownerUid, rutinaId, id, data); loadEjercicios() }
  async function handleDelete(id) { await deleteEjercicio(ownerUid, rutinaId, id); loadEjercicios() }

  if (loadingPage) return <><Navbar /><p className="loading" style={{ padding: '2rem' }}>Cargando…</p></>
  if (pageError)   return <><Navbar /><div className="page"><div className="alert alert-error">{pageError}</div><button className="btn btn-outline btn-sm" onClick={() => navigate('/rutinas')}>← Volver</button></div></>

  return (
    <>
      <Navbar />
      <div className="page">
        <button className="back-link" onClick={() => navigate('/rutinas')}>← Mis rutinas</button>

        <div className="page-header">
          <div>
            <h1>{rutina.nombre}</h1>
            {rutina.descripcion && <p style={{ marginTop: '.25rem' }}>{rutina.descripcion}</p>}
          </div>
          {isOwner && !showForm && (
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Agregar ejercicio</button>
          )}
        </div>

        {showForm && <EjercicioForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />}

        {loadingList && <p className="loading">Cargando ejercicios…</p>}

        {listError && (
          <div className="alert alert-error">
            {listError} <button className="link-btn" onClick={loadEjercicios} style={{ marginLeft: '.5rem' }}>Reintentar</button>
          </div>
        )}

        {!loadingList && !listError && ejercicios.length === 0 && (
          <div className="empty-state">
            <p>No hay ejercicios en esta rutina.</p>
            {isOwner && <button className="btn btn-primary" onClick={() => setShowForm(true)}>Agregar primer ejercicio</button>}
          </div>
        )}

        {ejercicios.map(ej => (
          <EjercicioCard key={ej.id} ejercicio={ej}
            ownerUid={ownerUid} currentUid={user.uid} currentRole={role}
            onUpdate={handleUpdate} onDelete={handleDelete} />
        ))}
      </div>
    </>
  )
}
