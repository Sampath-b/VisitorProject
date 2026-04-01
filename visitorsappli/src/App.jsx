import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import AddVisitorPage from './pages/AddVisitorPage'
import VisitorListPage from './pages/VisitorListPage'
import UserManagementPage from './pages/UserManagementPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/"         element={<LoginPage />}    />
          <Route path="/register" element={<RegisterPage />} />

          {/* ADMIN + SECURITY: Dashboard */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Layout><DashboardPage /></Layout>
            </ProtectedRoute>
          } />

          {/* ADMIN + SECURITY: Add Visitor */}
          <Route path="/add-visitor" element={
            <ProtectedRoute>
              <Layout><AddVisitorPage /></Layout>
            </ProtectedRoute>
          } />

          {/* ADMIN only: Visitor Log (approve/reject/checkout) */}
          <Route path="/visitors" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <Layout><VisitorListPage /></Layout>
            </ProtectedRoute>
          } />

          {/* ADMIN only: User Management (approve/reject registered users) */}
          <Route path="/user-management" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <Layout><UserManagementPage /></Layout>
            </ProtectedRoute>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
