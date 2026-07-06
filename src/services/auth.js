import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { app, db } from '../firebase'

const auth = getAuth(app)

/**
 * Crea la cuenta en Firebase Auth.
 * @returns {import('firebase/auth').UserCredential}
 */
export async function registerUser(email, password) {
  return createUserWithEmailAndPassword(auth, email, password)
}

/**
 * Escribe el documento usuarios/{uid} en Firestore.
 * Reintenta hasta 2 veces ante fallos transitorios.
 */
export async function createUserDocument(user) {
  const ref  = doc(db, 'usuarios', user.uid)
  const data = {
    email:     user.email,
    rol:       'usuario',
    fechaAlta: serverTimestamp(),
  }

  let lastError
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      await setDoc(ref, data)
      return
    } catch (err) {
      lastError = err
    }
  }

  throw new Error(
    'No se pudo guardar el perfil en Firestore. ' +
    'Intentá iniciar sesión para completar el registro. ' +
    `(${lastError?.message})`
  )
}
