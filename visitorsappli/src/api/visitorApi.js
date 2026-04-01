import axios from 'axios'

// Vite proxy forwards /api/* → http://localhost:8080/api/*
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// ── Auth ───────────────────────────────────────────────────
export const loginUser    = (username, password)       => api.post('/users/login',    { username, password })
export const registerUser = (username, password, role) => api.post('/users/register', { username, password, role })

// ── User Management (Admin only) ───────────────────────────
export const getAllUsers  = ()   => api.get('/users')
export const approveUser = (id) => api.put(`/users/${id}/approve`)
export const rejectUser  = (id) => api.put(`/users/${id}/reject`)

// ── Visitors ───────────────────────────────────────────────
export const getVisitors     = ()        => api.get('/visitors')
export const addVisitor      = (visitor) => api.post('/visitors', visitor)
export const approveVisitor  = (id)      => api.put(`/visitors/approve/${id}`)
export const rejectVisitor   = (id)      => api.put(`/visitors/reject/${id}`)
export const checkoutVisitor = (id)      => api.put(`/visitors/checkout/${id}`)
