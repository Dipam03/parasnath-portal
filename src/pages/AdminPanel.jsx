import { Link } from 'react-router-dom'
import { useAdminConfig } from '../context'

function ToggleCard({ label, checked, onChange, description }) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <p className="font-semibold text-slate-900">{label}</p>
        <p className="text-sm text-slate-500">{description}</p>
      </div>
      <div className="relative">
        <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
        <div className="h-7 w-12 rounded-full bg-slate-300 peer-checked:bg-emerald-600 motion-transition" />
        <div className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white peer-checked:translate-x-5 motion-transition" />
      </div>
    </label>
  )
}

function AdminPanel() {
  const { adminConfig, updateAdminConfig, resetAdminConfig } = useAdminConfig()

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-emerald-50 p-6 md:p-8">
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-lg md:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-slate-900">Admin Controls</h1>
          <Link to="/" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">Back Home</Link>
        </div>

        <div className="grid gap-4">
          <ToggleCard
            label="Enable OTP Verification"
            description="Require phone and email OTP before moving from booking step."
            checked={adminConfig.enableOtpVerification}
            onChange={(e) => updateAdminConfig({ enableOtpVerification: e.target.checked })}
          />
          <ToggleCard
            label="Enable UPI"
            description="Show UPI payment option in payment step."
            checked={adminConfig.enableUPI}
            onChange={(e) => updateAdminConfig({ enableUPI: e.target.checked })}
          />
          <ToggleCard
            label="Enable Cash"
            description="Show Cash payment option in payment step."
            checked={adminConfig.enableCash}
            onChange={(e) => updateAdminConfig({ enableCash: e.target.checked })}
          />
        </div>

        <button type="button" onClick={resetAdminConfig} className="mt-6 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Reset Defaults</button>
      </div>
    </main>
  )
}

export default AdminPanel
