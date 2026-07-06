import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Register       from './pages/Register.jsx'
import Login          from './pages/Login.jsx'
import Home           from './pages/Home.jsx'
import Rutinas        from './pages/Rutinas.jsx'
import RutinaDetalle  from './pages/RutinaDetalle.jsx'
import AdminPanel     from './pages/AdminPanel.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/register" element={<Register />} />
        <Route path="/login"    element={<Login />} />

        {/* Rutas protegidas — cualquier usuario autenticado */}
        <Route element={<ProtectedRoute />}>
          <Route path="/home"               element={<Home />} />
          <Route path="/rutinas"            element={<Rutinas />} />
          <Route path="/rutinas/:rutinaId"  element={<RutinaDetalle />} />
        </Route>

        {/* Rutas protegidas — solo admin */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminPanel />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
