import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, query, orderBy, getDocs, serverTimestamp,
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
 * Elimina una rutina (la Cloud Function se encarga de los ejercicios en cascada).
 */
export async function deleteRutina(uid, rutinaId) {
  const ref = doc(db, 'usuarios', uid, 'rutinas', rutinaId)
  return deleteDoc(ref)
}
