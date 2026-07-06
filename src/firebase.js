import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth, browserLocalPersistence, setPersistence } from 'firebase/auth'
import { getFunctions } from 'firebase/functions'

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
}

const app       = initializeApp(firebaseConfig)
const db        = getFirestore(app)
const auth      = getAuth(app)
const functions = getFunctions(app)

// Persistencia LOCAL: la sesión sobrevive al cierre del navegador
setPersistence(auth, browserLocalPersistence)

export { app, db, auth, functions }
