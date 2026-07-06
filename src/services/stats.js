import {
  doc, getDoc, collection, query,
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
 * Lee el documento pre-calculado stats/global.
 */
export async function getGlobalStats() {
  const snap = await getDoc(doc(db, 'stats', 'global'))
  if (!snap.exists()) return { totalUsuarios: 0, totalRutinas: 0 }
  return snap.data()
}
