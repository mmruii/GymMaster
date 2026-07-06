import { collection, getDocs, query, orderBy, limit, startAfter } from 'firebase/firestore'
import { getFunctions, httpsCallable } from 'firebase/functions'
import { db, app } from '../firebase'

const functions = getFunctions(app)

/**
 * Devuelve los primeros 20 usuarios ordenados por fechaAlta asc.
 * Admin only (Firestore rules: allow list if admin).
 */
export async function getUsers(lastDoc = null) {
  let q = query(collection(db, 'usuarios'), orderBy('fechaAlta', 'asc'), limit(20))
  if (lastDoc) q = query(collection(db, 'usuarios'), orderBy('fechaAlta', 'asc'), startAfter(lastDoc), limit(20))

  const snap = await getDocs(q)
  return {
    users:   snap.docs.map((d) => ({ uid: d.id, ...d.data() })),
    lastDoc: snap.docs[snap.docs.length - 1] ?? null,
    hasMore: snap.docs.length === 20,
  }
}

/**
 * Cambia el rol de un usuario via Cloud Function callable.
 * La CF actualiza Custom Claim + campo rol en Firestore simultáneamente.
 */
export async function changeUserRole(targetUid, newRole) {
  const fn = httpsCallable(functions, 'changeUserRole')
  return fn({ targetUid, newRole })
}
