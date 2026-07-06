import { useEffect, useState } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db } from './firebase'

const TIMEOUT_MS = 5000
const CONFIG_MISSING = !import.meta.env.VITE_FIREBASE_PROJECT_ID

function App() {
  const [estado, setEstado] = useState('Verificando conexión…')
  const [error,  setError]  = useState(
    CONFIG_MISSING
      ? 'Falta VITE_FIREBASE_PROJECT_ID. Copiá .env.example como .env y completá los valores.'
      : null
  )

  useEffect(() => {
    if (CONFIG_MISSING) return
    const timeout = new Promise((_, reject) =>
      setTimeout(
        () => reject(new Error('timeout de 5 segundos')),
        TIMEOUT_MS
      )
    )

    const lectura = getDoc(doc(db, 'test', 'connection'))

    Promise.race([lectura, timeout])
      .then((snap) => {
        if (snap.exists()) {
          setEstado('Conexión OK')
        } else {
          setError('El documento test/connection no existe en Firestore.')
        }
      })
      .catch((err) => {
        if (err.message === 'timeout de 5 segundos') {
          setError('No se pudo conectar con Firestore (timeout de 5 segundos).')
        } else {
          setError(`Error de Firestore: ${err.message}`)
        }
      })
  }, [])

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '2rem', maxWidth: '480px', margin: '0 auto' }}>
      <h1>Gimnasio Web — Deploy OK</h1>

      {!error && (
        <p style={{ color: estado === 'Conexión OK' ? 'green' : '#555' }}>
          {estado}
        </p>
      )}

      {error && (
        <p style={{ color: 'red' }}>
          {error}
        </p>
      )}
    </div>
  )
}

export default App
