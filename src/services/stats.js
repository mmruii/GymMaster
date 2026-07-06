import {
  collection, collectionGroup, query,
  orderBy, limit, getDocs, getCountFromServer,
} from 'firebase/firestore'
import { db } from '../firebase'

/**
 * Resumen para el usuario regular:
 * - total de rutinas propias (getCountFromServer)
 * - última rutina modificada (orderBy fechaModificacion desc, limit 1)
 */
export async function getUserSummary(uid) {
  const rutinasColl = collection(db, 'usuarios', uid, 'rutinas')

  const [countSnap, lastSnap] = await Promise.all([
    getCountFromServer(rutinasColl),
    getDocs(query(rutinasColl, orderBy('fechaModificacion', 'desc'), limit(1))),
  ])

  const total   = countSnap.data().count
  const lastDoc = lastSnap.docs[0]
  const ultima  = lastDoc ? { id: lastDoc.id, ...lastDoc.data() } : null

  return { totalRutinas: total, ultimaRutina: ultima }
}

/**
 * Estadísticas globales para el admin.
 * Calcula en tiempo real:
 *   - totalUsuarios: count de la colección usuarios
 *   - totalRutinas:  count del collection group rutinas
 */
export async function getGlobalStats() {
  const [usuariosSnap, rutinasSnap] = await Promise.all([
    getCountFromServer(collection(db, 'usuarios')),
    getCountFromServer(collectionGroup(db, 'rutinas')),
  ])

  return {
    totalUsuarios: usuariosSnap.data().count,
    totalRutinas:  rutinasSnap.data().count,
  }
}
