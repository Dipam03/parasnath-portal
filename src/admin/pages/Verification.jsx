import { useState } from 'react'

export default function Verification() {
  const [enabled, setEnabled] = useState(() => localStorage.getItem('admin_verification_enabled') === '1')
  const [type, setType] = useState(() => localStorage.getItem('admin_verification_type') || 'OTP')
  const [requireBefore, setRequireBefore] = useState(() => localStorage.getItem('admin_verification_require') === '1')

  const save = () => {
    localStorage.setItem('admin_verification_enabled', enabled ? '1' : '0')
    localStorage.setItem('admin_verification_type', type)
    localStorage.setItem('admin_verification_require', requireBefore ? '1' : '0')
    alert('Saved')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Verification Settings</h1>
      <div className="max-w-md space-y-3">
        <label className="flex items-center justify-between rounded border bg-white p-3">
          <div>
            <div className="font-semibold">Enable Verification</div>
            <div className="text-sm text-slate-500">Require verification flow for bookings</div>
          </div>
          <input type="checkbox" checked={enabled} onChange={(e)=>setEnabled(e.target.checked)} />
        </label>

        <div className="rounded border bg-white p-3">
          <label className="block text-sm mb-2">Verification Type</label>
          <select value={type} onChange={(e)=>setType(e.target.value)} className="w-full rounded border px-2 py-1">
            <option>OTP</option>
            <option>Manual</option>
          </select>
        </div>

        <label className="flex items-center justify-between rounded border bg-white p-3">
          <div>
            <div className="font-semibold">Require Verification Before Confirmation</div>
          </div>
          <input type="checkbox" checked={requireBefore} onChange={(e)=>setRequireBefore(e.target.checked)} />
        </label>

        <div>
          <button onClick={save} className="rounded bg-slate-900 px-4 py-2 text-white">Save</button>
        </div>
      </div>
    </div>
  )
}
