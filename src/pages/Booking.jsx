import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { StepNavigation, StepProgress } from '../components'
import { useAdminConfig } from '../context'
import { useFormData } from '../context'

function Booking() {
  const navigate = useNavigate()
  const { formData, setFormData } = useFormData()
  const { adminConfig } = useAdminConfig()
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [otpCodes, setOtpCodes] = useState({ phone: '', email: '' })
  const [otpState, setOtpState] = useState({
    phone: { sent: false, verified: false, mockOtp: '', message: '' },
    email: { sent: false, verified: false, mockOtp: '', message: '' },
  })

  const validateField = (name, value) => {
    if (name === 'phone' && !/^\d{10}$/.test(value.trim())) return 'Phone number must be exactly 10 digits.'
    if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Please enter a valid email address.'
    if (name === 'name' && !value.trim()) return 'Name is required.'
    if (name === 'trainType' && !value.trim()) return 'Please select train type.'
    if (name === 'passportPhoto' && !value) return 'Passport size photo is required.'
    return ''
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }))

    if (name === 'phone' || name === 'email') {
      setOtpState((prev) => ({ ...prev, [name]: { sent: false, verified: false, mockOtp: '', message: '' } }))
      setOtpCodes((prev) => ({ ...prev, [name]: '' }))
    }

    if (formError) setFormError('')
  }

  const handleBlur = (event) => {
    const { name, value } = event.target
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }))
  }

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0] || null
    setFormData((prev) => ({
      ...prev,
      passportPhoto: file,
      passportPhotoName: file ? file.name : '',
      passportPhotoPath: '',
    }))
    setErrors((prev) => ({ ...prev, passportPhoto: validateField('passportPhoto', file) }))
    if (formError) setFormError('')
  }

  const sendOtp = (field) => {
    const error = validateField(field, formData[field])
    if (error) {
      setErrors((prev) => ({ ...prev, [field]: error }))
      return
    }

    const mockOtp = '123456'
    setOtpState((prev) => ({
      ...prev,
      [field]: { sent: true, verified: false, mockOtp, message: `Mock OTP sent. Use ${mockOtp} to verify.` },
    }))
  }

  const verifyOtp = (field) => {
    const entered = otpCodes[field].trim()
    const expected = otpState[field].mockOtp

    if (entered.length !== 6) {
      setOtpState((prev) => ({ ...prev, [field]: { ...prev[field], message: 'OTP must be 6 digits.' } }))
      return
    }

    setOtpState((prev) => ({
      ...prev,
      [field]: {
        ...prev[field],
        verified: entered === expected,
        message: entered === expected ? 'Verified successfully.' : 'Invalid OTP. Try again.',
      },
    }))
  }

  const handleNext = () => {
    const nextErrors = {
      name: validateField('name', formData.name),
      phone: validateField('phone', formData.phone),
      email: validateField('email', formData.email),
      trainType: validateField('trainType', formData.trainType),
      passportPhoto: validateField('passportPhoto', formData.passportPhoto),
    }

    setErrors(nextErrors)

    if (Object.values(nextErrors).some(Boolean)) {
      setFormError('Please fix the highlighted fields before continuing.')
      return
    }

    if (adminConfig.enableOtpVerification && (!otpState.phone.verified || !otpState.email.verified)) {
      setFormError('Please verify both phone and email OTP before continuing.')
      return
    }

    navigate('/id-verification')
  }

  const inputClass = (fieldName) =>
    `w-full rounded-lg border bg-white px-4 py-2.5 text-slate-900 shadow-sm outline-none ring-emerald-100 transition focus:ring ${
      errors[fieldName] ? 'border-rose-500 focus:border-rose-500' : 'border-slate-300 focus:border-emerald-500'
    }`

  return (
    <main className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-lg animate-fade-in-up md:p-8">
        <StepProgress currentStep={1} />
        <div className="mb-8 rounded-xl bg-emerald-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Step 1 of 4</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Booking Details</h1>
          <p className="mt-2 text-slate-600">Fill in your details to continue the booking process.</p>
        </div>

        {formError ? <p className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 animate-pop-in">{formError}</p> : null}

        <form className="grid gap-6" noValidate>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-700">Name</label>
              <input id="name" name="name" type="text" value={formData.name} onChange={handleChange} onBlur={handleBlur} placeholder="Enter your full name" className={inputClass('name')} />
              {errors.name ? <p className="mt-1 text-sm text-rose-600">{errors.name}</p> : null}
            </div>
            <div>
              <label htmlFor="trainType" className="mb-2 block text-sm font-medium text-slate-700">Train Type</label>
              <select id="trainType" name="trainType" value={formData.trainType} onChange={handleChange} onBlur={handleBlur} className={inputClass('trainType')}>
                <option value="">Select train type</option>
                <option value="reservation">Reservation</option>
                <option value="general">General</option>
              </select>
              {errors.trainType ? <p className="mt-1 text-sm text-rose-600">{errors.trainType}</p> : null}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <label htmlFor="phone" className="mb-2 block text-sm font-medium text-slate-700">Phone</label>
            <input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange} onBlur={handleBlur} placeholder="Enter your phone number" className={inputClass('phone')} />
            {errors.phone ? <p className="mt-1 text-sm text-rose-600">{errors.phone}</p> : null}
            {adminConfig.enableOtpVerification ? (
              <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => sendOtp('phone')} className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700">Send Phone OTP</button>
                  {otpState.phone.verified ? <span className="text-sm font-medium text-emerald-700">Phone verified</span> : null}
                </div>
                {otpState.phone.sent ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <input type="text" inputMode="numeric" maxLength={6} value={otpCodes.phone} onChange={(e) => setOtpCodes((prev) => ({ ...prev, phone: e.target.value }))} placeholder="Enter 6-digit OTP" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
                    <button type="button" onClick={() => verifyOtp('phone')} className="rounded-md bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-600">Verify</button>
                  </div>
                ) : null}
                {otpState.phone.message ? <p className="mt-2 text-sm text-slate-600">{otpState.phone.message}</p> : null}
              </div>
            ) : null}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">Email</label>
            <input id="email" name="email" type="email" value={formData.email} onChange={handleChange} onBlur={handleBlur} placeholder="Enter your email" className={inputClass('email')} />
            {errors.email ? <p className="mt-1 text-sm text-rose-600">{errors.email}</p> : null}
            {adminConfig.enableOtpVerification ? (
              <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => sendOtp('email')} className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700">Send Email OTP</button>
                  {otpState.email.verified ? <span className="text-sm font-medium text-emerald-700">Email verified</span> : null}
                </div>
                {otpState.email.sent ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <input type="text" inputMode="numeric" maxLength={6} value={otpCodes.email} onChange={(e) => setOtpCodes((prev) => ({ ...prev, email: e.target.value }))} placeholder="Enter 6-digit OTP" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
                    <button type="button" onClick={() => verifyOtp('email')} className="rounded-md bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-600">Verify</button>
                  </div>
                ) : null}
                {otpState.email.message ? <p className="mt-2 text-sm text-slate-600">{otpState.email.message}</p> : null}
              </div>
            ) : null}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <label htmlFor="passportPhoto" className="mb-2 block text-sm font-medium text-slate-700">Passport Size Photo (Mandatory)</label>
            <input
              id="passportPhoto"
              name="passportPhoto"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              className={`w-full rounded-lg border bg-white px-4 py-2.5 text-slate-900 file:mr-4 file:rounded-md file:border-0 file:bg-emerald-700 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-emerald-600 ${errors.passportPhoto ? 'border-rose-500' : 'border-slate-300'}`}
            />
            {formData.passportPhotoName ? <p className="mt-2 text-sm text-slate-600">Selected photo: {formData.passportPhotoName}</p> : null}
            {errors.passportPhoto ? <p className="mt-1 text-sm text-rose-600">{errors.passportPhoto}</p> : null}
          </div>
        </form>

        <StepNavigation onPrevious={() => navigate('/')} onNext={handleNext} previousLabel="Back" nextLabel="Next: ID Verification" />
      </div>
    </main>
  )
}

export default Booking
