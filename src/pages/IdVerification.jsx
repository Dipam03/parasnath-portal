import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { uploadIdDocument } from '../api/bookingApi'
import { StepNavigation, StepProgress } from '../components'
import { useFormData } from '../context'

const idTypeConfig = {
  Aadhaar: { label: 'Aadhaar Number', placeholder: 'Enter 12-digit Aadhaar number', maxLength: 12 },
  PAN: { label: 'PAN Number', placeholder: 'Enter PAN number (e.g. ABCDE1234F)', maxLength: 10 },
  'College ID': { label: 'College ID Number', placeholder: 'Enter your college ID', maxLength: 20 },
}

function IdVerification() {
  const navigate = useNavigate()
  const { formData, setFormData } = useFormData()
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [uploadState, setUploadState] = useState({ status: 'idle', message: '' })
  const selectedConfig = idTypeConfig[formData.idType]

  const validateIdNumber = (idType, idNumber) => {
    const trimmedValue = idNumber.trim()
    if (!idType || !trimmedValue) return 'ID number is required.'
    if (idType === 'Aadhaar' && !/^\d{12}$/.test(trimmedValue)) return 'Aadhaar number must be exactly 12 digits.'
    if (idType === 'PAN' && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(trimmedValue)) return 'PAN format must be like ABCDE1234F.'
    return ''
  }

  const validateAddress = (value) => {
    const trimmed = String(value || '').trim()
    if (!trimmed) return 'Permanent address is required.'
    if (trimmed.length < 10) return 'Please enter a complete address.'
    return ''
  }

  const handleTypeChange = (event) => {
    const selectedType = event.target.value
    setFormData((prev) => ({ ...prev, idType: selectedType, idNumber: '' }))
    setErrors({})
    setFormError('')
  }

  const handleIdNumberChange = (event) => {
    let value = event.target.value
    if (formData.idType === 'Aadhaar') value = value.replace(/\D/g, '').slice(0, 12)
    else if (formData.idType === 'PAN') value = value.toUpperCase().slice(0, 10)
    else if (formData.idType === 'College ID') value = value.slice(0, 20)
    setFormData((prev) => ({ ...prev, idNumber: value }))
    setErrors((prev) => ({ ...prev, idNumber: validateIdNumber(formData.idType, value) }))
  }

  const handleIdNumberBlur = () => {
    setErrors((prev) => ({ ...prev, idNumber: validateIdNumber(formData.idType, formData.idNumber) }))
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null
    setFormData((prev) => ({
      ...prev,
      idDocument: file,
      idDocumentName: file ? file.name : '',
      idDocumentPath: '',
    }))
    setErrors((prev) => ({ ...prev, idDocument: '' }))
    setFormError('')
    setUploadState({ status: 'idle', message: '' })
  }

  const handleAddressChange = (event) => {
    const value = event.target.value
    setFormData((prev) => ({ ...prev, address: value }))
    setErrors((prev) => ({ ...prev, address: validateAddress(value) }))
    setFormError('')
  }

  const handleUploadFile = async () => {
    if (!formData.idDocument) {
      setErrors((prev) => ({ ...prev, idDocument: 'Please choose a file before upload.' }))
      return
    }

    try {
      setUploadState({ status: 'loading', message: 'Uploading file...' })
      const result = await uploadIdDocument(formData.idDocument)
      setFormData((prev) => ({
        ...prev,
        idDocumentPath: result?.filePath || '',
      }))
      setUploadState({ status: 'success', message: 'File uploaded successfully.' })
    } catch (error) {
      setUploadState({ status: 'error', message: error.message || 'Failed to upload file.' })
    }
  }

  const handleNext = () => {
    const nextErrors = {
      idType: formData.idType ? '' : 'Please select an ID type.',
      idNumber: validateIdNumber(formData.idType, formData.idNumber),
      address: validateAddress(formData.address),
      idDocument: formData.idDocumentPath ? '' : 'Please upload an ID document.',
    }

    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) {
      setFormError('Please complete all required ID details before continuing.')
      return
    }

    navigate('/payment')
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-lg animate-fade-in-up md:p-8">
        <StepProgress currentStep={2} />
        <div className="mb-8 rounded-xl bg-emerald-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Step 2 of 4</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">ID Verification</h1>
          <p className="mt-2 text-slate-600">Provide your identity details for verification.</p>
        </div>

        {formError ? <p className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 animate-pop-in">{formError}</p> : null}

        <form className="grid gap-6" noValidate>
          <div>
            <label htmlFor="idType" className="mb-2 block text-sm font-medium text-slate-700">ID Type</label>
            <select id="idType" name="idType" value={formData.idType} onChange={handleTypeChange} className={`w-full rounded-lg border bg-white px-4 py-2.5 text-slate-900 shadow-sm outline-none ring-emerald-100 focus:ring ${errors.idType ? 'border-rose-500 focus:border-rose-500' : 'border-slate-300 focus:border-emerald-500'}`}>
              <option value="">Select ID type</option><option value="Aadhaar">Aadhaar</option><option value="PAN">PAN</option><option value="College ID">College ID</option>
            </select>
            {errors.idType ? <p className="mt-1 text-sm text-rose-600">{errors.idType}</p> : null}
          </div>

          {formData.idType ? (
            <div>
              <label htmlFor="idNumber" className="mb-2 block text-sm font-medium text-slate-700">{selectedConfig.label}</label>
              <input id="idNumber" name="idNumber" type="text" value={formData.idNumber} onChange={handleIdNumberChange} onBlur={handleIdNumberBlur} placeholder={selectedConfig.placeholder} maxLength={selectedConfig.maxLength} className={`w-full rounded-lg border px-4 py-2.5 text-slate-900 shadow-sm outline-none ring-emerald-100 focus:ring ${errors.idNumber ? 'border-rose-500 focus:border-rose-500' : 'border-slate-300 focus:border-emerald-500'}`} />
              {errors.idNumber ? <p className="mt-1 text-sm text-rose-600">{errors.idNumber}</p> : null}
            </div>
          ) : null}

          <div>
            <label htmlFor="address" className="mb-2 block text-sm font-medium text-slate-700">Permanent Address</label>
            <textarea
              id="address"
              name="address"
              rows={3}
              value={formData.address || ''}
              onChange={handleAddressChange}
              placeholder="Enter your permanent full address"
              className={`w-full rounded-lg border px-4 py-2.5 text-slate-900 shadow-sm outline-none ring-emerald-100 focus:ring ${errors.address ? 'border-rose-500 focus:border-rose-500' : 'border-slate-300 focus:border-emerald-500'}`}
            />
            {errors.address ? <p className="mt-1 text-sm text-rose-600">{errors.address}</p> : null}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <label htmlFor="idDocument" className="mb-2 block text-sm font-medium text-slate-700">Upload ID Document (Image/PDF)</label>
            <input id="idDocument" name="idDocument" type="file" accept="image/*,.pdf" onChange={handleFileChange} className={`w-full rounded-lg border bg-white px-4 py-2.5 text-slate-900 file:mr-4 file:rounded-md file:border-0 file:bg-emerald-700 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-emerald-600 ${errors.idDocument ? 'border-rose-500' : 'border-slate-300'}`} />
            {formData.idDocumentName ? <p className="mt-2 text-sm text-slate-600">Selected file: {formData.idDocumentName}</p> : null}
            <div className="mt-3">
              <button
                type="button"
                onClick={handleUploadFile}
                disabled={!formData.idDocument || uploadState.status === 'loading'}
                className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {uploadState.status === 'loading' ? 'Uploading...' : 'Upload File'}
              </button>
            </div>
            {uploadState.message ? (
              <p className={`mt-2 text-sm ${uploadState.status === 'success' ? 'text-emerald-700' : uploadState.status === 'error' ? 'text-rose-600' : 'text-slate-600'}`}>
                {uploadState.message}
              </p>
            ) : null}
            {errors.idDocument ? <p className="mt-1 text-sm text-rose-600">{errors.idDocument}</p> : null}
          </div>
        </form>

        <StepNavigation onPrevious={() => navigate('/booking')} onNext={handleNext} nextLabel="Next: Payment" />
      </div>
    </main>
  )
}

export default IdVerification
