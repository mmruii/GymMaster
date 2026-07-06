import {
  collection, getDocs, doc, updateDoc,
  query, orderBy, limit, startAfter,
} from 'firebase/firestore'
import { db } from '../firebase'

/**
 * Devuelve los primeros 20 usuarios ordenados por fechaAlta asc.
 * Admin only (Firestore rules: allow list if isAdmin()).
 */
export async function getUsers(lastDoc = null) {
  let q = query(collection(db, 'usuarios'), orderBy('fechaAlta', 'asc'), limit(20))
  if (lastDoc) q = query(
    collection(db, 'usuarios'), orderBy('fechaAlta', 'asc'),
    startAfter(lastDoc), limit(20)
  )
  const snap = await getDocs(q)
  return {
    users:   snap.docs.map((d) => ({ uid: d.id, ...d.data() })),
    lastDoc: snap.docs[snap.docs.length - 1] ?? null,
    hasMore: snap.docs.length === 20,
  }
}

/**
 * Cambia el rol de un usuario directamente en Firestore.
 * (Sin Cloud Functions — Firestore rules permiten que admin cambie solo el campo rol de otros)
 * El cambio toma efecto la próxima vez que el usuario afectado recargue la página.
 */
export async function changeUserRole(targetUid, newRole) {
  await updateDoc(doc(db, 'usuarios', targetUid), { rol: newRole })
}
