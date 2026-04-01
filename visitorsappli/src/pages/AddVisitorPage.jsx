import { useState } from 'react'
import {
  UserPlus, User, Phone, Briefcase, Building2,
  CheckCircle2, Smartphone, Loader2, AlertCircle, QrCode,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { addVisitor } from '../api/visitorApi'

const EMPTY = { name: '', phone: '', purpose: '', hostName: '' }

export default function AddVisitorPage() {
  const [form,       setForm]       = useState(EMPTY)
  const [submitting, setSubmitting] = useState(false)
  const [saved,      setSaved]      = useState(null)
  const [sms,        setSms]        = useState('idle') // idle | sending | sent
  const [error,      setError]      = useState('')

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const res = await addVisitor(form)
      setSaved(res.data)         // backend returns visitor with accessPin
      setSms('sending')
      setTimeout(() => setSms('sent'), 2000)
    } catch {
      setError('Failed to register visitor. Check the backend connection on port 8080.')
    } finally {
      setSubmitting(false)
    }
  }

  const reset = () => {
    setForm(EMPTY); setSaved(null); setSms('idle'); setError('')
  }

  /* ── Success screen ── */
  if (saved) return (
    <div className="max-w-2xl mx-auto py-6">
      <PageHeader />
      <div className="bg-white rounded-2xl border border-green-100 shadow-xl p-8 flex flex-col items-center text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <CheckCircle2 className="w-10 h-10 text-green-500" />
        </div>
        <h3 className="text-2xl font-bold text-slate-800">Registration Successful</h3>
        <p className="text-slate-500 text-sm mt-1">
          <span className="font-semibold">{saved.name}</span>'s gate pass has been created.&nbsp;
          ID: <span className="font-mono font-bold text-blue-600">#{saved.id}</span>
        </p>
        <p className="text-xs text-slate-400 mt-1 mb-6">
          Status: {saved.status} · Checked in at {new Date(saved.checkInTime).toLocaleTimeString()}
        </p>

        {/* QR Code + PIN from backend */}
        <div className="bg-slate-50 rounded-2xl border border-slate-100 p-6 w-full max-w-xs flex flex-col items-center gap-3 shadow-inner">
          <div className="flex items-center gap-2 text-slate-600 mb-1">
            <QrCode className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">Gate Pass QR Code</span>
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
            <QRCodeSVG
              value={JSON.stringify({
                id:   saved.id,
                name: saved.name,
                host: saved.hostName,
                pin:  saved.accessPin,
              })}
              size={160}
              level="H"
              includeMargin={false}
            />
          </div>
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest mt-1">Access PIN</p>
          <div className="text-4xl font-mono font-bold tracking-[0.3em] text-blue-600 bg-white px-5 py-2.5 rounded-xl border-2 border-blue-100 w-full text-center">
            {saved.accessPin}
          </div>
          <p className="text-xs text-slate-400 text-center">
            This PIN and QR code have been sent to <span className="font-semibold">{saved.phone}</span>
          </p>
        </div>

        {/* SMS Status */}
        {sms !== 'idle' && (
          <div className={`mt-4 w-full max-w-sm flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-sm transition-all ${
            sms === 'sending'
              ? 'bg-blue-50 border-blue-200 text-blue-600'
              : 'bg-green-50 border-green-200 text-green-700'
          }`}>
            {sms === 'sending'
              ? <><div className="w-4 h-4 border-2 border-blue-600/30 border-t-blue-600 rounded-full animate-spin shrink-0" />
                  <span className="font-medium">Sending gate pass SMS to {saved.phone}…</span></>
              : <><Smartphone className="w-4 h-4 shrink-0" />
                  <span className="font-medium">Gate pass SMS sent to {saved.phone}</span></>
            }
          </div>
        )}

        <button onClick={reset}
          className="mt-6 px-6 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-xl transition-colors">
          Register Another Visitor
        </button>
      </div>
    </div>
  )

  /* ── Form ── */
  return (
    <div className="max-w-2xl mx-auto py-6">
      <PageHeader />
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="h-1.5 bg-blue-600 w-full" />
        <div className="p-8">
          {error && (
            <div className="mb-5 flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" />{error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <Field label="Full Name" icon={User}>
              <input type="text" name="name" required value={form.name} onChange={handleChange}
                placeholder="E.g. Jane Doe" className={inputCls} />
            </Field>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Phone Number" icon={Phone}>
                <input type="tel" name="phone" required value={form.phone} onChange={handleChange}
                  placeholder="+91 99999 00000" className={inputCls} />
              </Field>
              <Field label="Host Name" icon={Building2}>
                <input type="text" name="hostName" required value={form.hostName} onChange={handleChange}
                  placeholder="Whom to meet" className={inputCls} />
              </Field>
            </div>

            <Field label="Purpose of Visit" icon={Briefcase} top>
              <textarea name="purpose" required rows={3} value={form.purpose} onChange={handleChange}
                placeholder="E.g. Project discussion, Interview, Maintenance"
                className={`${inputCls} resize-none`} />
            </Field>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" onClick={reset}
                className="px-5 py-2.5 rounded-xl text-slate-600 font-medium hover:bg-slate-100 transition-colors text-sm">
                Cancel
              </button>
              <button type="submit" disabled={submitting}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60
                           text-white font-semibold rounded-xl shadow-md transition-all text-sm min-w-[160px] justify-center">
                {submitting
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Registering…</>
                  : <><UserPlus className="w-4 h-4" /> Register Visitor</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

function PageHeader() {
  return (
    <div className="mb-7">
      <h2 className="text-2xl font-bold text-slate-800">New Visitor Registration</h2>
      <p className="text-slate-500 text-sm mt-1">Enter details to generate a gate pass and send SMS to visitor.</p>
    </div>
  )
}

const inputCls =
  'w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm ' +
  'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white ' +
  'hover:bg-slate-100 transition-all'

function Field({ label, icon: Icon, top = false, children }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-semibold text-slate-700">{label}</label>
      <div className="relative group">
        <Icon className={`absolute left-3 ${top ? 'top-3' : 'top-1/2 -translate-y-1/2'} h-4 w-4 text-slate-400 group-focus-within:text-blue-500 pointer-events-none transition-colors`} />
        {children}
      </div>
    </div>
  )
}
