import { createContext, useContext, useMemo, useState } from 'react'

const defaultAdminConfig = {
  enableOtpVerification: true,
  enableUPI: true,
  enableCash: true,
}

const storageKey = 'parasnath_admin_config'

const loadInitialConfig = () => {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return defaultAdminConfig
    const parsed = JSON.parse(raw)
    return { ...defaultAdminConfig, ...parsed }
  } catch {
    return defaultAdminConfig
  }
}

const AdminConfigContext = createContext(null)

function AdminConfigProvider({ children }) {
  const [adminConfig, setAdminConfig] = useState(loadInitialConfig)

  const updateAdminConfig = (updates) => {
    setAdminConfig((prev) => {
      const next = { ...prev, ...updates }
      localStorage.setItem(storageKey, JSON.stringify(next))
      return next
    })
  }

  const resetAdminConfig = () => {
    setAdminConfig(defaultAdminConfig)
    localStorage.setItem(storageKey, JSON.stringify(defaultAdminConfig))
  }

  const value = useMemo(
    () => ({ adminConfig, updateAdminConfig, resetAdminConfig }),
    [adminConfig],
  )

  return <AdminConfigContext.Provider value={value}>{children}</AdminConfigContext.Provider>
}

function useAdminConfig() {
  const context = useContext(AdminConfigContext)
  if (!context) {
    throw new Error('useAdminConfig must be used within an AdminConfigProvider')
  }
  return context
}

export { AdminConfigProvider, useAdminConfig, defaultAdminConfig }
