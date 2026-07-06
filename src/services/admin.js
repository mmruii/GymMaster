import { collection, getDocs } from 'firebase/firestore'
import { db } from '../firebase'

/**
 * Devuelve todos los documentos de la colección usuarios.
 * Solo accesible con Custom Claim role == "admin" (enforced por Firestore rules).
 */
export async function getUsers() {
  const snap = await getDocs(collection(db, 'usuarios'))
  return snap.docs.map((d) => ({ uid: d.id, ...d.data() }))
}
