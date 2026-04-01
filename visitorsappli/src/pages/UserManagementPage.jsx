import { useState, useEffect, useCallback } from 'react'
import {
  Users, RefreshCw, Check, X, AlertCircle,
  ShieldCheck, Clock, Search,
} from 'lucide-react'
import { getAllUsers, approveUser, rejectUser } from '../api/visitorApi'

function AccountBadge({ status }) {
  const MAP = {
    APPROVED: 'bg-green-100 text-green-800 border-green-200',
    PENDING:  'bg-amber-100 text-amber-800 border-amber-200',
    REJECTED: 'bg-red-100   text-red-800   border-red-200',
  }
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border shadow-sm
      ${MAP[status] ?? 'bg-gray-100 text-gray-700 border-gray-200'}
      ${status === 'PENDING' ? 'animate-pulse' : ''}`}>
      {status === 'PENDING'  && <Clock      className="h-3 w-3" />}
      {status === 'APPROVED' && <Check      className="h-3 w-3" />}
      {status === 'REJECTED' && <X          className="h-3 w-3" />}
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  )
}

function RoleBadge({ role }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold border ${
      role === 'ADMIN'
        ? 'bg-purple-50 text-purple-700 border-purple-200'
        : 'bg-blue-50 text-blue-700 border-blue-200'
    }`}>
      <ShieldCheck className="h-3 w-3" />
      {role}
    </span>
  )
}

export default function UserManagementPage() {
  const [users,    setUsers]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [actionId, setActionId] = useState(null)
  const [error,    setError]    = useState('')
  const [search,   setSearch]   = useState('')
  const [filter,   setFilter]   = useState('All')

  const fetchUsers = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const res = await getAllUsers()
      setUsers(res.data)
    } catch {
      setError('Could not load users. Is Spring Boot running on port 8080?')
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const doAction = async (id, fn) => {
    setActionId(id); setError('')
    try {
      const res = await fn(id)
      setUsers(prev => prev.map(u => u.id === res.data.id ? res.data : u))
    } catch {
      setError('Action failed. Please try again.')
    } finally { setActionId(null) }
  }

  const pending  = users.filter(u => u.accountStatus === 'PENDING').length
  const approved = users.filter(u => u.accountStatus === 'APPROVED').length
  const rejected = users.filter(u => u.accountStatus === 'REJECTED').length

  const filtered = users.filter(u => {
    const q = search.toLowerCase()
    const matchQ = u.username?.toLowerCase().includes(q) || u.role?.toLowerCase().includes(q)
    const matchF = filter === 'All' || u.accountStatus === filter
    return matchQ && matchF
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">User Management</h2>
          <p className="text-slate-500 text-sm mt-1">Approve or reject staff registration requests.</p>
        </div>
        <button onClick={fetchUsers}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-xl text-sm shadow-sm transition-colors">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Pending Approval', count: pending,  bg: 'bg-amber-50',  text: 'text-amber-600',  border: 'border-amber-200' },
          { label: 'Approved Users',   count: approved, bg: 'bg-green-50',  text: 'text-green-600',  border: 'border-green-200' },
          { label: 'Rejected Users',   count: rejected, bg: 'bg-red-50',    text: 'text-red-600',    border: 'border-red-200'   },
        ].map(({ label, count, bg, text, border }) => (
          <div key={label} className={`${bg} border ${border} rounded-xl p-4 flex items-center gap-4`}>
            <div className={`text-3xl font-bold ${text}`}>{loading ? '—' : count}</div>
            <div className={`text-sm font-semibold ${text}`}>{label}</div>
          </div>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">
          <AlertCircle className="h-4 w-4 shrink-0" />{error}
        </div>
      )}

      {/* Pending banner */}
      {!loading && pending > 0 && (
        <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
          <Clock className="h-5 w-5 text-amber-600 shrink-0" />
          <span>
            <strong>{pending} user{pending > 1 ? 's' : ''}</strong> waiting for your approval.
            Review and approve or reject below.
          </span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <input type="text" placeholder="Search by username or role…"
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {['All', 'PENDING', 'APPROVED', 'REJECTED'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  filter === f
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}>
                {f === 'All' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
                {f === 'PENDING' && pending > 0 && (
                  <span className="ml-1.5 bg-amber-500 text-white text-xs rounded-full px-1.5 py-0.5">
                    {pending}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Account Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={4} className="px-6 py-14 text-center text-slate-400 text-sm">
                  <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-slate-300" />
                  Loading users…
                </td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400 text-sm">
                  <Users className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                  No users found
                </td></tr>
              ) : filtered.map(u => (
                <tr key={u.id} className={`transition-colors ${
                  u.accountStatus === 'PENDING' ? 'bg-amber-50/40 hover:bg-amber-50/70' : 'hover:bg-slate-50/70'
                }`}>
                  {/* Username */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center font-bold text-sm uppercase border ${
                        u.role === 'ADMIN'
                          ? 'bg-purple-100 text-purple-700 border-purple-200'
                          : 'bg-blue-100 text-blue-700 border-blue-200'
                      }`}>
                        {u.username?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{u.username}</p>
                        <p className="text-xs text-slate-400">ID #{u.id}</p>
                      </div>
                    </div>
                  </td>

                  {/* Role */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <RoleBadge role={u.role} />
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <AccountBadge status={u.accountStatus} />
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-2">
                      {actionId === u.id ? (
                        <RefreshCw className="h-4 w-4 animate-spin text-slate-400" />
                      ) : u.accountStatus === 'PENDING' ? (
                        <>
                          <button onClick={() => doAction(u.id, approveUser)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded-lg transition-colors">
                            <Check className="h-3.5 w-3.5" /> Approve
                          </button>
                          <button onClick={() => doAction(u.id, rejectUser)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold rounded-lg transition-colors">
                            <X className="h-3.5 w-3.5" /> Reject
                          </button>
                        </>
                      ) : u.accountStatus === 'APPROVED' ? (
                        <button onClick={() => doAction(u.id, rejectUser)}
                          className="flex items-center gap-1.5 px-3 py-1.5 border border-red-200 hover:bg-red-50 text-red-500 text-xs font-semibold rounded-lg transition-colors">
                          <X className="h-3.5 w-3.5" /> Revoke
                        </button>
                      ) : (
                        <button onClick={() => doAction(u.id, approveUser)}
                          className="flex items-center gap-1.5 px-3 py-1.5 border border-green-200 hover:bg-green-50 text-green-600 text-xs font-semibold rounded-lg transition-colors">
                          <Check className="h-3.5 w-3.5" /> Re-approve
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/60 text-sm text-slate-500">
          {filtered.length} of {users.length} users · {pending} pending approval
        </div>
      </div>
    </div>
  )
}
