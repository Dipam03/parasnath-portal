const API_BASE_URL = 'http://localhost:5000/api'

async function parseApiResponse(response, endpoint) {
  const contentType = response.headers.get('content-type') || ''
  const raw = await response.text()

  console.log('[Frontend][API] response received', {
    endpoint,
    status: response.status,
    contentType,
    preview: raw.slice(0, 200),
  })

  if (!contentType.includes('application/json')) {
    throw new Error(`Expected JSON but received ${contentType || 'unknown content type'}`)
  }

  try {
    return JSON.parse(raw)
  } catch (parseError) {
    console.error('[Frontend][API] JSON parse failed', { endpoint, parseError, raw })
    throw new Error('Invalid JSON response from server')
  }
}

export async function createBooking(formData) {
  const endpoint = `${API_BASE_URL}/booking`

  try {
    console.log('[Frontend][API] request started', {
      action: 'createBooking',
      endpoint,
      hasIdDocument: formData.has('idDocument'),
    })

    const response = await fetch(endpoint, { method: 'POST', body: formData })
    const result = await parseApiResponse(response, endpoint)

    if (!response.ok) {
      console.error('[Frontend][API] request failed', {
        action: 'createBooking',
        status: response.status,
        result,
      })
      throw new Error(result.message || 'Failed to save booking')
    }

    console.log('[Frontend][API] createBooking request succeeded', {
      bookingId: result?.data?._id,
    })

    return result
  } catch (error) {
    console.error('[Frontend][API] createBooking unexpected error', error)
    throw error
  }
}

export async function uploadIdDocument(file) {
  const endpoint = `${API_BASE_URL}/upload`
  const payload = new FormData()
  payload.append('file', file)

  console.log('[Frontend][API] request started', {
    action: 'uploadIdDocument',
    endpoint,
    fileName: file?.name,
  })

  const response = await fetch(endpoint, { method: 'POST', body: payload })
  const result = await parseApiResponse(response, endpoint)

  if (!response.ok) {
    throw new Error(result.error || result.message || 'Failed to upload file')
  }

  return result
}

export async function fetchBookingHistory() {
  const endpoint = `${API_BASE_URL}/booking`
  console.log('[Frontend][API] request started', { action: 'fetchBookingHistory', endpoint })
  const response = await fetch(endpoint)
  const result = await parseApiResponse(response, endpoint)

  if (!response.ok) {
    throw new Error(result.message || 'Failed to fetch booking history')
  }

  return result.data || []
}

export async function fetchPreviousBookingByPhone(phone) {
  const endpoint = `${API_BASE_URL}/booking/${encodeURIComponent(phone)}`
  console.log('[Frontend][API] request started', {
    action: 'fetchPreviousBookingByPhone',
    endpoint,
  })
  const response = await fetch(endpoint)
  const result = await parseApiResponse(response, endpoint)

  if (!response.ok) {
    throw new Error(result.message || 'Failed to fetch bookings')
  }

  return result.data || []
}
