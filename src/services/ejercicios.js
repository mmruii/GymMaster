import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, getDocs, serverTimestamp, writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase'

function ejerciciosColl(uid, rutinaId) {
  return collection(db, 'usuarios', uid, 'rutinas', rutinaId, 'ejercicios')
}

function rutinaRef(uid, rutinaId) {
  return doc(db, 'usuarios', uid, 'rutinas', rutinaId)
}

/**
 * Ordenamiento en cliente:
 * 1. Ejercicios con orden != null → orden asc
 * 2. Ejercicios con orden == null → fechaCreacion asc
 * 3. Desempate mismo orden → fechaCreacion asc
 */
export function sortEjercicios(ejercicios) {
  return [...ejercicios].sort((a, b) => {
    const aOrden = a.orden ?? null
    const bOrden = b.orden ?? null

    if (aOrden !== null && bOrden !== null) {
      if (aOrden !== bOrden) return aOrden - bOrden
    } else if (aOrden !== null) return -1
    else if (bOrden !== null)  return  1

    // Desempate por fechaCreacion
    const aTs = a.fechaCreacion?.toMillis?.() ?? 0
    const bTs = b.fechaCreacion?.toMillis?.() ?? 0
    return aTs - bTs
  })
}

/** Devuelve los ejercicios de una rutina ordenados en cliente. */
export async function getEjercicios(uid, rutinaId) {
  const snap = await getDocs(ejerciciosColl(uid, rutinaId))
  const raw  = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  return sortEjercicios(raw)
}

/** Crea un ejercicio y actualiza fechaModificacion de la rutina (batch). */
export async function createEjercicio(uid, rutinaId, data) {
  const batch = writeBatch(db)

  const newRef = doc(ejerciciosColl(uid, rutinaId))
  batch.set(newRef, {
    ...data,
    fechaCreacion: serverTimestamp(),
  })

  batch.update(rutinaRef(uid, rutinaId), {
    fechaModificacion: serverTimestamp(),
  })

  await batch.commit()
  return newRef.id
}

/** Edita un ejercicio y actualiza fechaModificacion de la rutina (batch). */
export async function updateEjercicio(uid, rutinaId, ejercicioId, data) {
  const batch = writeBatch(db)

  batch.update(doc(ejerciciosColl(uid, rutinaId), ejercicioId), data)
  batch.update(rutinaRef(uid, rutinaId), {
    fechaModificacion: serverTimestamp(),
  })

  await batch.commit()
}

/** Elimina un ejercicio y actualiza fechaModificacion de la rutina (batch). */
export async function deleteEjercicio(uid, rutinaId, ejercicioId) {
  const batch = writeBatch(db)

  batch.delete(doc(ejerciciosColl(uid, rutinaId), ejercicioId))
  batch.update(rutinaRef(uid, rutinaId), {
    fechaModificacion: serverTimestamp(),
  })

  await batch.commit()
}
