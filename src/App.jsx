import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Register from './pages/Register.jsx'

// Páginas aún no implementadas — placeholders
function LoginPlaceholder()  { return <h2>Login — próximamente</h2> }
function HomePlaceholder()   { return <h2>Home — próximamente</h2> }

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login"    element={<LoginPlaceholder />} />
        <Route path="/home"     element={<HomePlaceholder />} />
        <Route path="*"         element={<Navigate to="/register" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
