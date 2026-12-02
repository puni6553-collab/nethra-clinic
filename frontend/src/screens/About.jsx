import { useEffect, useState } from 'react'
import { api } from '../api.js'
import StarRating from '../components/StarRating.jsx'

const AVATARS = ['/avatar-1.svg', '/avatar-2.svg', '/avatar-3.svg', '/avatar-4.svg']

// Public clinic story: hours, doctors, specialities — straight from /api/clinic.
// Rendered both signed out (site chrome) and inside the app (sidebar chrome).
export default function About() {
  const [clinic, setClinic] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .clinic()
      .then(setClinic)
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <div className="alert">{error}</div>
  if (!clinic) {
    return (
      <p className="muted">
        <span className="spinner" aria-hidden="true" /> Loading clinic information…
      </p>
    )
  }

  return (
    <div className="stack">
      <section className="page-hero">
        <p className="section-kicker">About us</p>
        <h1 className="page-title">{clinic.name}</h1>
        <p className="hero-tagline">{clinic.tagline}</p>
        <p className="hero-intro">{clinic.intro}</p>
      </section>

      <div className="landing-cols">
        <section className="card">
          <h2 className="section-title">Visit us</h2>
          <img
            className="map-img"
            src="/location.svg"
            alt="Stylised map showing the clinic location"
            width="480"
            height="280"
          />
          <div className="notes">
            <div className="note">{clinic.address}</div>
            <div className="note">{clinic.email}</div>
            <div className="note">Consultations: {clinic.sessions}</div>
            <div className="note">
              Visit length — new {clinic.visit_length.new} min · follow-up{' '}
              {clinic.visit_length.follow_up} min
            </div>
          </div>
        </section>

        <section className="card" id="hours">
          <h2 className="section-title">Opening hours</h2>
          <ul className="hours-list">
            {clinic.hours.map((h) => (
              <li key={h.day} className={h.closed ? 'closed' : ''}>
                <span>{h.day}</span>
                <span className="mono">{h.hours}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card">
        <div className="section-head">
          <div>
            <p className="section-kicker">Our team</p>
            <h2 className="section-title">Doctors</h2>
          </div>
        </div>
        <div className="doc-grid">
          {clinic.doctors.map((d, i) => (
            <div className="doc-tile doc-tile-lg" key={d.doctor_id}>
              <img
                className="doc-photo"
                src={AVATARS[i % AVATARS.length]}
                alt=""
                width="56"
                height="56"
              />
              <div>
                <div className="doc-name">{d.name}</div>
                <div className="muted small">{d.specialities.join(' · ')}</div>
                <div className="doc-rating">
                  <StarRating score={4.5} />
                  <span className="small muted">4.5 patient rating</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
