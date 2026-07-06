const { onDocumentDeleted } = require('firebase-functions/v2/firestore')
const { initializeApp }    = require('firebase-admin/app')
const { getFirestore }     = require('firebase-admin/firestore')

initializeApp()

/**
 * Elimina en cascada todos los ejercicios de una rutina eliminada.
 * Se ejecuta en batches de 500 para no superar los límites de Firestore.
 */
exports.deleteEjerciciosOnRutinaDelete = onDocumentDeleted(
  'usuarios/{uid}/rutinas/{rutinaId}',
  async (event) => {
    const { uid, rutinaId } = event.params
    const db  = getFirestore()
    const ref = db.collection('usuarios').doc(uid).collection('rutinas').doc(rutinaId).collection('ejercicios')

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
