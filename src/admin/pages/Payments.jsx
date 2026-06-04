import { useState } from 'react'

export default function Payments() {
  const [methods, setMethods] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('admin_payment_methods'))
      return parsed || { UPI: true, Cash: true, Bank: false }
    } catch (e) {
      return { UPI: true, Cash: true, Bank: false }
    }
  })

  const update = (key) => {
    const next = { ...methods, [key]: !methods[key] }
    setMethods(next)
    localStorage.setItem('admin_payment_methods', JSON.stringify(next))
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Payment Settings</h1>
      <div className="grid gap-3 max-w-md">
        {['UPI','Cash','Bank'].map((m) => (
          <label key={m} className="flex items-center justify-between rounded border bg-white p-3">
            <div>
              <div className="font-semibold">{m}</div>
              <div className="text-sm text-slate-500">Enable {m} as a payment option</div>
            </div>
            <input type="checkbox" checked={methods[m==='Bank'?'Bank':m]} onChange={() => update(m==='Bank'?'Bank':m)} />
          </label>
        ))}

        <div className="rounded border bg-white p-3">
          <label className="block text-sm">UPI ID</label>
          <input defaultValue={localStorage.getItem('admin_upi')||''} onBlur={(e)=>localStorage.setItem('admin_upi',e.target.value)} className="w-full rounded border px-2 py-1" />
          <label className="block text-sm mt-2">Bank Account</label>
          <input defaultValue={localStorage.getItem('admin_bank_account')||''} onBlur={(e)=>localStorage.setItem('admin_bank_account',e.target.value)} className="w-full rounded border px-2 py-1" />
          <label className="block text-sm mt-2">IFSC</label>
          <input defaultValue={localStorage.getItem('admin_ifsc')||''} onBlur={(e)=>localStorage.setItem('admin_ifsc',e.target.value)} className="w-full rounded border px-2 py-1" />
        </div>
      </div>
    </div>
  )
}
