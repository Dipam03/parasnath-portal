import { Navigate, Route, Routes } from 'react-router-dom'
import AdminPanel from './pages/AdminPanel'
import AdminRoot from './admin/AdminRoot'
import Booking from './pages/Booking'
import BookingHistory from './pages/BookingHistory'
import Home from './pages/Home'
import IdVerification from './pages/IdVerification'
import Payment from './pages/Payment'
import PreviousBooking from './pages/PreviousBooking'
import Success from './pages/Success'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/booking" element={<Booking />} />
      <Route path="/id-verification" element={<IdVerification />} />
      <Route path="/payment" element={<Payment />} />
      <Route path="/success" element={<Success />} />
      <Route path="/history" element={<BookingHistory />} />
      <Route path="/previous-booking" element={<PreviousBooking />} />
      <Route path="/admin/*" element={<AdminRoot />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
