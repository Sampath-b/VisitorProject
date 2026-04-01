import { useState, useEffect, useCallback } from 'react'
import {
  Search, Filter, Check, X, LogOut,
  Download, RefreshCw, AlertCircle,
} from 'lucide-react'
import { getVisitors, approveVisitor, rejectVisitor, checkoutVisitor } from '../api/visitorApi'

function StatusBadge({ status }) {
  const MAP = {
    APPROVED:  'bg-green-100 text-green-800 border-green-200',
    PENDING:   'bg-amber-100 text-amber-800 border-amber-200',
    REJECTED:  'bg-red-100   text-red-800   border-red-200',
    COMPLETED: 'bg-slate-100 text-slate-700 border-slate-200',
  }
  const label = status === 'COMPLETED' ? 'Checked Out'
    : status.charAt(0) + status.slice(1).toLowerCase()
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border shadow-sm
      ${MAP[status] ?? 'bg-gray-100 text-gray-700 border-gray-200'}
      ${status === 'PENDING' ? 'animate-pulse' : ''}`}>
      {label}
    </span>
  )
}

export default function VisitorListPage() {
  const [visitors,     setVisitors]     = useState([])
  const [loading,      setLoading]      = useState(true)
  const [actionId,     setActionId]     = useState(null)
  const [error,        setError]        = useState('')
  const [search,       setSearch]       = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const fetchAll = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const res = await getVisitors()
      setVisitors(res.data)
    } catch {
      setError('Could not load visitors. Is Spring Boot running on port 8080?')
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const doAction = async (id, fn) => {
    setActionId(id); setError('')
    try {
      const res = await fn(id)
      setVisitors(prev => prev.map(v => v.id === res.data.id ? res.data : v))
    } catch {
      setError('Action failed. Please try again.')
    } finally { setActionId(null) }
  }

  const fmtTime = (iso) =>
    iso ? new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'

  const filtered = visitors.filter(v => {
    const q = search.toLowerCase()
    return (
      (v.name?.toLowerCase().includes(q) ||
       v.hostName?.toLowerCase().includes(q) ||
       v.purpose?.toLowerCase().includes(q)) &&
      (statusFilter === 'All' || v.status === statusFilter)
    )
  })

  const exportCSV = () => {
    const header = ['ID','Name','Phone','Purpose','Host','Status','PIN','Check In','Check Out']
    const rows = visitors.map(v => [
      v.id, v.name, v.phone, v.purpose, v.hostName, v.status, v.accessPin ?? '',
      v.checkInTime  ? new Date(v.checkInTime).toLocaleString()  : '',
      v.checkOutTime ? new Date(v.checkOutTime).toLocaleString() : '',
    ])
    const csv = [header, ...rows].map(r => r.join(',')).join('\n')
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })),
      download: 'visitors.csv',
    })
    a.click()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Visitor Log</h2>
          <p className="text-slate-500 text-sm mt-1">Approve, reject, and manage all visitors. (Admin only)</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchAll}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-medium py-2 px-4 rounded-xl shadow-sm text-sm transition-colors">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button onClick={exportCSV}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-medium py-2 px-4 rounded-xl shadow-sm text-sm transition-colors">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">
          <AlertCircle className="h-4 w-4 shrink-0" />{error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <input type="text" placeholder="Search by name, host, or purpose…"
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="pl-9 pr-8 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none outline-none">
              <option value="All">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4">Visitor Info</th>
                <th className="px-6 py-4">Purpose & Host</th>
                <th className="px-6 py-4">Check In / Out</th>
                <th className="px-6 py-4">PIN</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-14 text-center text-slate-400 text-sm">
                  <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-slate-300" />
                  Loading visitors…
                </td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-14 text-center text-slate-500">
                  <Search className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm">No visitors found.</p>
                  <button onClick={() => { setSearch(''); setStatusFilter('All') }}
                    className="mt-3 text-blue-600 text-sm hover:underline">Clear filters</button>
                </td></tr>
              ) : filtered.map(v => (
                <tr key={v.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-bold text-sm uppercase">
                        {v.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{v.name}</p>
                        <p className="text-xs text-slate-500">{v.phone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-900">{v.purpose}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />{v.hostName}
                    </p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <p className="text-sm font-medium text-slate-700">{fmtTime(v.checkInTime)}</p>
                    <p className="text-xs text-slate-400">
                      {v.checkOutTime ? `Out: ${fmtTime(v.checkOutTime)}` : 'Inside'}
                    </p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-mono text-sm font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg">
                      {v.accessPin ?? '—'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={v.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {actionId === v.id ? (
                        <RefreshCw className="h-4 w-4 animate-spin text-slate-400" />
                      ) : (
                        <>
                          {v.status === 'PENDING' && (
                            <>
                              <ActionBtn onClick={() => doAction(v.id, approveVisitor)} title="Approve"
                                cls="text-green-600 hover:bg-green-50 hover:border-green-200">
                                <Check className="h-4 w-4" />
                              </ActionBtn>
                              <ActionBtn onClick={() => doAction(v.id, rejectVisitor)} title="Reject"
                                cls="text-red-600 hover:bg-red-50 hover:border-red-200">
                                <X className="h-4 w-4" />
                              </ActionBtn>
                            </>
                          )}
                          {v.status === 'APPROVED' && (
                            <ActionBtn onClick={() => doAction(v.id, checkoutVisitor)} title="Check Out"
                              cls="text-amber-600 hover:bg-amber-50 hover:border-amber-200">
                              <LogOut className="h-4 w-4" />
                            </ActionBtn>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/60 text-sm text-slate-500">
          Showing {filtered.length} of {visitors.length} visitors
        </div>
      </div>
    </div>
  )
}

function ActionBtn({ onClick, title, cls, children }) {
  return (
    <button onClick={onClick} title={title}
      className={`p-1.5 rounded-lg border border-transparent transition-colors ${cls}`}>
      {children}
    </button>
  )
}
