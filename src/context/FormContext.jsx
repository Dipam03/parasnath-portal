import { createContext, useContext, useMemo, useState } from 'react'

const initialFormData = {
  name: '',
  phone: '',
  email: '',
  address: '',
  passportPhoto: null,
  passportPhotoName: '',
  passportPhotoPath: '',
  trainType: '',
  trainClass: '',
  journeyDate: '',
  idType: '',
  idNumber: '',
  idIssuedBy: '',
  idDocument: null,
  idDocumentName: '',
  idDocumentPath: '',
  paymentMethod: '',
  upiId: '',
  paymentStatus: '',
  transactionId: '',
  amount: '',
  bookingId: '',
  createdAt: '',
}

const FormContext = createContext(null)

function FormProvider({ children }) {
  const [formData, setFormData] = useState(initialFormData)

  const resetFormData = () => {
    setFormData(initialFormData)
  }

  const value = useMemo(
    () => ({ formData, setFormData, resetFormData }),
    [formData],
  )

  return <FormContext.Provider value={value}>{children}</FormContext.Provider>
}

function useFormData() {
  const context = useContext(FormContext)

  if (!context) {
    throw new Error('useFormData must be used within a FormProvider')
  }

  return context
}

export { FormProvider, useFormData }
