import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../firebase'

/**
 * Crea la cuenta en Firebase Auth.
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

/**
 * Verifica que el documento usuarios/{uid} existe; lo crea si falta.
 */
export async function ensureUserDocument(user) {
  const ref  = doc(db, 'usuarios', user.uid)
  const snap = await getDoc(ref)
  if (!snap.exists()) {
    try {
      await setDoc(ref, {
        email:     user.email,
        rol:       'usuario',
        fechaAlta: serverTimestamp(),
      })
    } catch (err) {
      throw new Error(
        'No se pudo crear el perfil de usuario. ' +
        'Verificá tu conexión e intentá de nuevo. ' +
        `(${err?.message})`
      )
    }
  }
}

/**
 * Inicia sesión. ensureUserDocument NO bloquea el login si falla.
 */
export async function loginUser(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email, password)
  // Intento silencioso — si falla, el usuario igual puede entrar
  ensureUserDocument(credential.user).catch(() => {})
  return credential
}

/**
 * Cierra la sesión activa.
 */
export async function logoutUser() {
  return signOut(auth)
}

/**
 * Envía email de recuperación de contraseña.
 */
export async function resetPassword(email) {
  return sendPasswordResetEmail(auth, email)
}
