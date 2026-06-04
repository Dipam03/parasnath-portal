import { Link } from 'react-router-dom'

const heroImage =
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=80'

function Home() {
  return (
    <main className="min-h-screen">
      <section
        className="relative flex min-h-screen w-full items-center justify-center bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-black/50" />

        <div className="relative z-10 mx-4 w-full max-w-3xl rounded-2xl border border-white/20 bg-white/10 p-8 text-center text-white shadow-2xl backdrop-blur-md animate-fade-in-up md:p-10">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">Sacred Journey</p>
          <h1 className="text-4xl font-extrabold leading-tight md:text-6xl">Parasnath Yatra</h1>
          <p className="mt-4 text-lg text-slate-100 md:text-xl">Plan your spiritual journey ??????</p>

          <p className="mt-5 text-sm leading-relaxed text-slate-200 md:text-base">
            Howrah to Parasnath by overnight train, with a peaceful morning arrival near the hills.
            Begin your pilgrimage with comfort, clarity, and a smooth booking flow.
          </p>

          <div className="mt-8 flex justify-center">
            <Link
              to="/booking"
              className="rounded-full bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 px-8 py-3 text-sm font-bold text-slate-900 shadow-lg transition duration-300 hover:-translate-y-0.5 hover:from-emerald-300 hover:to-cyan-300 hover:shadow-xl"
            >
              Start Booking
            </Link>
          </div>

          <div className="mt-3 flex justify-center">
            <Link
              to="/previous-booking"
              className="rounded-full border border-white/60 bg-white/10 px-5 py-2 text-xs font-semibold text-white transition duration-300 hover:bg-white/20"
            >
              Check Previous Booking
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Home
