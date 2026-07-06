import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Register       from './pages/Register.jsx'
import Login          from './pages/Login.jsx'
import Rutinas        from './pages/Rutinas.jsx'
import RutinaDetalle  from './pages/RutinaDetalle.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Navbar         from './components/Navbar.jsx'

// Páginas aún no implementadas — placeholders
function HomePlaceholder()  { return <><Navbar /><main style={{ padding: '2rem' }}><h2>Home — próximamente</h2></main></> }
function AdminPlaceholder() { return <><Navbar /><main style={{ padding: '2rem' }}><h2>Admin — próximamente</h2></main></> }

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/register" element={<Register />} />
        <Route path="/login"    element={<Login />} />

        {/* Rutas protegidas — cualquier usuario autenticado */}
        <Route element={<ProtectedRoute />}>
          <Route path="/home"               element={<HomePlaceholder />} />
          <Route path="/rutinas"            element={<Rutinas />} />
          <Route path="/rutinas/:rutinaId"  element={<RutinaDetalle />} />
        </Route>

        {/* Rutas protegidas — solo admin */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminPlaceholder />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
