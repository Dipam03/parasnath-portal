import { useState } from 'react'

const defaultFields = {
  name: { enabled: true, required: true },
  phone: { enabled: true, required: true },
  email: { enabled: true, required: true },
  idProof: { enabled: true, required: true },
  address: { enabled: false, required: false },
}

export default function Settings() {
  const [fields, setFields] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('admin_form_fields'))
      return parsed || defaultFields
    } catch {
      return defaultFields
    }
  })

  const toggle = (key, prop) => {
    const next = { ...fields, [key]: { ...fields[key], [prop]: !fields[key][prop] } }
    setFields(next)
    localStorage.setItem('admin_form_fields', JSON.stringify(next))
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Form Field Controls</h1>
      <div className="grid gap-3 max-w-md">
        {Object.keys(fields).map(k=> (
          <div key={k} className="flex items-center justify-between rounded border bg-white p-3">
            <div>
              <div className="font-semibold">{k}</div>
              <div className="text-sm text-slate-500">Enable/Require controls</div>
            </div>
            <div className="flex gap-2">
              <label className="flex items-center gap-2"><input type="checkbox" checked={fields[k].enabled} onChange={()=>toggle(k,'enabled')} /> Enabled</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={fields[k].required} onChange={()=>toggle(k,'required')} /> Required</label>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
