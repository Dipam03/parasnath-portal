import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createBooking } from '../api/bookingApi'
import { StepNavigation, StepProgress } from '../components'
import { useAdminConfig, useFormData } from '../context'

function Payment() {
  const navigate = useNavigate()
  const { formData, setFormData } = useFormData()
  const { adminConfig } = useAdminConfig()
  const [requestState, setRequestState] = useState({ status: 'idle', message: '' })
  const isSubmitting = requestState.status === 'loading'

  const handleMethodChange = (method) => {
    if (isSubmitting) return
    setFormData((prev) => ({ ...prev, paymentMethod: method, upiId: method === 'UPI' ? prev.upiId : '' }))
    setRequestState({ status: 'idle', message: '' })
  }

  const handleUpiChange = (event) => {
    if (isSubmitting) return
    setFormData((prev) => ({ ...prev, upiId: event.target.value }))
    setRequestState({ status: 'idle', message: '' })
  }

  const validateBeforeNext = () => {
    if (!adminConfig.enableUPI && !adminConfig.enableCash) return 'No payment methods are enabled by admin settings.'
    if (!formData.paymentMethod) return 'Please select a payment method.'
    if (formData.paymentMethod === 'UPI' && adminConfig.enableUPI) {
      const upiPattern = /^[\w.-]{2,}@[\w.-]{2,}$/
      if (!upiPattern.test(formData.upiId.trim())) return 'Please enter a valid UPI ID (example@upi).'
    }
    if (!formData.passportPhotoPath && !formData.passportPhoto) return 'Passport size photo is missing. Please upload it in Booking Details.'
    if (!formData.idDocumentPath && !formData.idDocument) return 'ID document is missing. Please re-upload it in ID Verification.'
    return ''
  }

  const handleNext = async () => {
    if (isSubmitting) return
    const validationError = validateBeforeNext()
    if (validationError) {
      setRequestState({ status: 'error', message: validationError })
      return
    }

    try {
      setRequestState({ status: 'loading', message: 'Submitting your booking. Please wait...' })
      const payload = new FormData()
      payload.append('name', formData.name)
      payload.append('phone', formData.phone)
      payload.append('email', formData.email)
      payload.append('address', formData.address || '')
      payload.append('trainType', formData.trainType)
      payload.append('idType', formData.idType)
      payload.append('idNumber', formData.idNumber)
      payload.append('paymentMethod', formData.paymentMethod)
      payload.append('upiId', formData.upiId || '')
      payload.append('amount', formData.amount || '0')
      payload.append('paymentStatus', formData.paymentStatus || 'pending')
      payload.append('transactionId', formData.transactionId || '')
      if (formData.passportPhotoPath) payload.append('passportPhotoPath', formData.passportPhotoPath)
      if (formData.passportPhoto && !formData.passportPhotoPath) payload.append('passportPhoto', formData.passportPhoto)
      if (formData.idDocumentPath) payload.append('idDocumentPath', formData.idDocumentPath)
      if (formData.idDocument && !formData.idDocumentPath) payload.append('idDocument', formData.idDocument)

      const result = await createBooking(payload)
      setFormData((prev) => ({
        ...prev,
        bookingId: result?.data?.bookingCode || result?.data?._id || '',
        createdAt: result?.data?.createdAt || '',
        passportPhotoPath: result?.data?.personalDetails?.passportPhotoPath || prev.passportPhotoPath || '',
      }))

      setRequestState({ status: 'success', message: 'Booking submitted successfully. Redirecting...' })
      setTimeout(() => navigate('/success'), 900)
    } catch (submitError) {
      setRequestState({ status: 'error', message: submitError.message || 'Failed to submit booking. Please try again.' })
    }
  }

  const renderStatusMessage = () => {
    if (requestState.status === 'loading') return <p className="mb-4 rounded-lg border border-sky-200 bg-sky-50 px-4 py-2 text-sm text-sky-700">{requestState.message}</p>
    if (requestState.status === 'success') return <p className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-700">{requestState.message}</p>
    if (requestState.status === 'error') return <p className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700">{requestState.message}</p>
    return null
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-lg animate-fade-in-up md:p-8">
        <StepProgress currentStep={3} />
        <div className="mb-8 rounded-xl bg-emerald-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Step 3 of 4</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Payment</h1>
          <p className="mt-2 text-slate-600">Select a payment option to complete your booking.</p>
        </div>

        {renderStatusMessage()}

        {!adminConfig.enableUPI && !adminConfig.enableCash ? (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">No payment methods are enabled by admin settings.</p>
        ) : (
          <div className="space-y-4">
            {adminConfig.enableUPI ? (
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-400">
                <input type="radio" name="paymentMethod" value="UPI" checked={formData.paymentMethod === 'UPI'} onChange={() => handleMethodChange('UPI')} disabled={isSubmitting} className="mt-1 h-4 w-4" />
                <div><p className="font-medium text-slate-900">UPI Payment</p><p className="text-sm text-slate-600">Pay securely using any UPI app.</p></div>
              </label>
            ) : null}
            {adminConfig.enableCash ? (
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-400">
                <input type="radio" name="paymentMethod" value="Cash" checked={formData.paymentMethod === 'Cash'} onChange={() => handleMethodChange('Cash')} disabled={isSubmitting} className="mt-1 h-4 w-4" />
                <div><p className="font-medium text-slate-900">Cash</p><p className="text-sm text-slate-600">Pay in cash at the designated counter.</p></div>
              </label>
            ) : null}
            {adminConfig.enableUPI && formData.paymentMethod === 'UPI' ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <label htmlFor="upiId" className="mb-2 block text-sm font-medium text-slate-700">UPI ID</label>
                <input id="upiId" name="upiId" type="text" value={formData.upiId} onChange={handleUpiChange} disabled={isSubmitting} placeholder="example@upi" className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 shadow-sm outline-none ring-emerald-100 focus:border-emerald-500 focus:ring" />
              </div>
            ) : null}
          </div>
        )}

        <StepNavigation onPrevious={() => navigate('/id-verification')} onNext={handleNext} nextLabel={isSubmitting ? 'Submitting...' : 'Complete Booking'} nextDisabled={isSubmitting} previousDisabled={isSubmitting} />
      </div>
    </main>
  )
}

export default Payment
