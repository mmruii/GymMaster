import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, query, orderBy, getDocs, serverTimestamp, writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase'

function rutinasColl(uid) {
  return collection(db, 'usuarios', uid, 'rutinas')
}

/**
 * Devuelve las rutinas del usuario ordenadas por fechaCreacion desc.
 */
export async function getRutinas(uid) {
  const q    = query(rutinasColl(uid), orderBy('fechaCreacion', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/**
 * Crea una nueva rutina.
 */
export async function createRutina(uid, { nombre, descripcion = '' }) {
  return addDoc(rutinasColl(uid), {
    nombre,
    descripcion,
    uid,
    fechaCreacion:     serverTimestamp(),
    fechaModificacion: serverTimestamp(),
  })
}

/**
 * Edita nombre y/o descripción de una rutina.
 */
export async function updateRutina(uid, rutinaId, data) {
  const ref = doc(db, 'usuarios', uid, 'rutinas', rutinaId)
  return updateDoc(ref, {
    ...data,
    fechaModificacion: serverTimestamp(),
  })
}

/**
 * Elimina una rutina con cascade delete de sus ejercicios (sin Cloud Functions).
 */
export async function deleteRutina(uid, rutinaId) {
  // 1. Eliminar todos los ejercicios primero (cascade en cliente)
  const ejerciciosColl = collection(db, 'usuarios', uid, 'rutinas', rutinaId, 'ejercicios')
  const snap = await getDocs(ejerciciosColl)
  if (!snap.empty) {
    const batch = writeBatch(db)
    snap.docs.forEach((d) => batch.delete(d.ref))
    await batch.commit()
  }
  // 2. Eliminar la rutina
  await deleteDoc(doc(db, 'usuarios', uid, 'rutinas', rutinaId))
}
