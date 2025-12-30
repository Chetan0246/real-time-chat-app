import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { useAuth } from './hooks/useAuth'
import { PrivateRoute } from './components/PrivateRoute'
import { Login } from './pages/Login'
import { Chat } from './pages/Chat'
import { Profile } from './pages/Profile'

function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/chat" replace /> : <Login />}
      />
      <Route
        path="/chat"
        element={
          <PrivateRoute>
            <Chat />
          </PrivateRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <Profile />
          </PrivateRoute>
        }
      />
      <Route
        path="/"
        element={
          user ? <Navigate to="/chat" replace /> : <Navigate to="/login" replace />
        }
      />
    </Routes>
  )
}

function App() {
  return (
    <>
      <Router>
        <AppRoutes />
      </Router>
      <Analytics />
    </>
  )
}

export default App

