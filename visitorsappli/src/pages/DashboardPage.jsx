import { useState, useEffect } from 'react'
import { Users, CheckCircle, Clock, XCircle, TrendingUp, RefreshCw, AlertCircle } from 'lucide-react'
import { getVisitors } from '../api/visitorApi'

export default function DashboardPage() {
  const [visitors, setVisitors] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')

  const fetchData = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await getVisitors()
      setVisitors(res.data)
    } catch {
      setError('Failed to load visitors. Is the backend running on port 8080?')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const total     = visitors.length
  const approved  = visitors.filter(v => v.status === 'APPROVED').length
  const pending   = visitors.filter(v => v.status === 'PENDING').length
  const rejected  = visitors.filter(v => v.status === 'REJECTED').length
  const completed = visitors.filter(v => v.status === 'COMPLETED').length

  const STATS = [
    { label: 'Total Visitors', value: total,    icon: Users,       bg: 'bg-blue-50',  text: 'text-blue-500'  },
    { label: 'Approved',       value: approved,  icon: CheckCircle, bg: 'bg-green-50', text: 'text-green-500' },
    { label: 'Pending',        value: pending,   icon: Clock,       bg: 'bg-amber-50', text: 'text-amber-500' },
    { label: 'Rejected',       value: rejected,  icon: XCircle,     bg: 'bg-red-50',   text: 'text-red-500'   },
  ]

  const BARS = [
    { label: 'Approved',  count: approved,  color: 'bg-green-500' },
    { label: 'Pending',   count: pending,   color: 'bg-amber-500' },
    { label: 'Rejected',  count: rejected,  color: 'bg-red-500'   },
    { label: 'Completed', count: completed, color: 'bg-blue-500'  },
  ]

  const recent = [...visitors]
    .sort((a, b) => new Date(b.checkInTime) - new Date(a.checkInTime))
    .slice(0, 5)

  const dotColor = (s) =>
    ({ APPROVED: 'bg-green-500', PENDING: 'bg-amber-500', REJECTED: 'bg-red-500', COMPLETED: 'bg-blue-500' }[s] ?? 'bg-slate-400')

  const fmtTime = (iso) =>
    iso ? new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Dashboard Overview</h2>
          <p className="text-slate-500 text-sm mt-1">Live visitor activity and access logs.</p>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-xl text-sm shadow-sm transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">
          <AlertCircle className="h-4 w-4 shrink-0" />{error}
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {STATS.map(({ label, value, icon: Icon, bg, text }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 flex flex-col gap-4 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">
                  {loading ? <span className="text-slate-300">—</span> : value}
                </p>
              </div>
              <div className={`p-3 rounded-xl ${bg}`}>
                <Icon className={`h-6 w-6 ${text}`} />
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <TrendingUp className="h-3.5 w-3.5" /> Live from backend
            </div>
          </div>
        ))}
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Status breakdown */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 lg:col-span-2">
          <h3 className="font-semibold text-slate-800 mb-5">Status Breakdown</h3>
          <div className="space-y-4">
            {BARS.map(({ label, count, color }) => (
              <div key={label}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-600 font-medium">{label}</span>
                  <span className="text-slate-400">{count} / {total}</span>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${color} rounded-full transition-all duration-700`}
                    style={{ width: total > 0 ? `${(count / total) * 100}%` : '0%' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent activity */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
          <h3 className="font-semibold text-slate-800 mb-4">Recent Activity</h3>
          {loading ? (
            <div className="flex items-center justify-center h-40 text-slate-400 text-sm">
              <RefreshCw className="h-5 w-5 animate-spin mr-2" /> Loading...
            </div>
          ) : recent.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-slate-400 text-sm">
              No visitors yet
            </div>
          ) : (
            <div className="space-y-3">
              {recent.map((v, i) => (
                <div key={v.id} className="flex gap-3">
                  <div className="relative mt-1 shrink-0">
                    <div className={`h-3 w-3 rounded-full border-2 border-white ring-2 ring-slate-100 ${dotColor(v.status)}`} />
                    {i < recent.length - 1 && (
                      <div className="absolute left-[5px] top-3 w-px h-7 bg-slate-200" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{v.name}</p>
                    <p className="text-xs text-slate-500">{v.status} · {fmtTime(v.checkInTime)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
