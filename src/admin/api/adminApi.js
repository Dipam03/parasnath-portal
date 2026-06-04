const API_BASE = '/api/admin'

export async function fetchStats() {
  const res = await fetch(`${API_BASE}/stats`)
  return res.json()
}

export async function fetchBookings() {
  const res = await fetch(`${API_BASE}/bookings`)
  return res.json()
}

export async function updatePaymentStatus(id, status) {
  const res = await fetch(`${API_BASE}/bookings/${id}/payment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  return res.json()
}

export async function updateVerification(id, verified) {
  const res = await fetch(`${API_BASE}/bookings/${id}/verification`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ verified }),
  })
  return res.json()
}

export async function deleteBooking(id) {
  const res = await fetch(`${API_BASE}/bookings/${id}`, { method: 'DELETE' })
  return res.json()
}
