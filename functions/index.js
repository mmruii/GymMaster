const { onDocumentDeleted, onDocumentCreated } = require('firebase-functions/v2/firestore')
const { onCall, HttpsError }  = require('firebase-functions/v2/https')
const { initializeApp }       = require('firebase-admin/app')
const { getFirestore, FieldValue } = require('firebase-admin/firestore')
const { getAuth }             = require('firebase-admin/auth')

initializeApp()

const STATS_REF = () => getFirestore().doc('stats/global')

// ─── Spec 005: Eliminación en cascada de ejercicios ───────────────────────────

/**
 * Elimina en cascada todos los ejercicios de una rutina eliminada.
 */
exports.deleteEjerciciosOnRutinaDelete = onDocumentDeleted(
  'usuarios/{uid}/rutinas/{rutinaId}',
  async (event) => {
    const { uid, rutinaId } = event.params
    const db  = getFirestore()
    const ref = db.collection('usuarios').doc(uid)
                  .collection('rutinas').doc(rutinaId)
                  .collection('ejercicios')

    const snap = await ref.get()
    if (snap.empty) return

    const BATCH_SIZE = 500
    let batch = db.batch()
    let count = 0

    for (const doc of snap.docs) {
      batch.delete(doc.ref)
      count++
      if (count === BATCH_SIZE) {
        await batch.commit()
        batch = db.batch()
        count = 0
      }
    }

    if (count > 0) await batch.commit()
  }
)

// ─── Spec 007: Contadores globales ────────────────────────────────────────────

/** Incrementa totalUsuarios al crearse un nuevo documento en /usuarios/{uid} */
exports.onUserCreated = onDocumentCreated(
  'usuarios/{uid}',
  async () => {
    await STATS_REF().set(
      { totalUsuarios: FieldValue.increment(1) },
      { merge: true }
    )
  }
)

/** Incrementa totalRutinas al crearse una rutina */
exports.onRutinaCreated = onDocumentCreated(
  'usuarios/{uid}/rutinas/{rutinaId}',
  async () => {
    await STATS_REF().set(
      { totalRutinas: FieldValue.increment(1) },
      { merge: true }
    )
  }
)

/** Decrementa totalRutinas al eliminarse una rutina */
exports.onRutinaDeleted = onDocumentDeleted(
  'usuarios/{uid}/rutinas/{rutinaId}',
  async () => {
    await STATS_REF().set(
      { totalRutinas: FieldValue.increment(-1) },
      { merge: true }
    )
  }
)

// ─── Spec 008: Cambio de rol ─────────────────────────────────────────────────

/**
 * Cloud Function callable que actualiza el Custom Claim + campo rol en Firestore.
 * Solo puede ser invocada por un usuario con Custom Claim role == "admin".
 */
exports.changeUserRole = onCall(async (request) => {
  // Verificar que el caller es admin
  if (request.auth?.token?.role !== 'admin') {
    throw new HttpsError('permission-denied', 'Solo un administrador puede cambiar roles.')
  }

  const { targetUid, newRole } = request.data

  // El admin no puede cambiar su propio rol
  if (request.auth.uid === targetUid) {
    throw new HttpsError('invalid-argument', 'No podés cambiar tu propio rol.')
  }

  const VALID_ROLES = ['usuario', 'admin']
  if (!VALID_ROLES.includes(newRole)) {
    throw new HttpsError('invalid-argument', `Rol inválido: ${newRole}`)
  }

  const db   = getFirestore()
  const auth = getAuth()

  await Promise.all([
    auth.setCustomUserClaims(targetUid, { role: newRole }),
    db.doc(`usuarios/${targetUid}`).update({ rol: newRole }),
  ])

  return { success: true }
})
