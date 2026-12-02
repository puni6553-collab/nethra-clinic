import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'

// Site footer: brand + disclaimer, quick links, contact and hours. Replaces
// the one-liner that used to be copy-pasted into three screens.
export default function Footer({ signedIn = false }) {
  const [clinic, setClinic] = useState(null)

  useEffect(() => {
    api
      .clinic()
      .then(setClinic)
      .catch(() => setClinic(null))
  }, [])

  return (
    <footer className="foot">
      <div className="foot-grid">
        <div className="foot-col foot-brand">
          <span className="foot-name">NetraCare Eye Clinic</span>
          <p className="muted small">
            Calm, careful eye care — with every rule checked before you book.
          </p>
          <p className="foot-disclaimer">
            NetraCare is fictional. All patients and appointments are synthetic.
          </p>
        </div>

        <div className="foot-col">
          <h3 className="foot-head">Explore</h3>
          <ul className="foot-links">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/about">About us</Link>
            </li>
            <li>
              {signedIn ? (
                <Link to="/app/about#hours">Opening hours</Link>
              ) : (
                <Link to="/#hours">Opening hours</Link>
              )}
            </li>
            <li>
              {signedIn ? <Link to="/app">Dashboard</Link> : <Link to="/login">Sign in</Link>}
            </li>
          </ul>
        </div>

        <div className="foot-col">
          <h3 className="foot-head">Visit us</h3>
          {clinic ? (
            <ul className="foot-links foot-plain">
              <li>{clinic.address}</li>
              <li>
                <a href={`mailto:${clinic.email}`}>{clinic.email}</a>
              </li>
              <li>{clinic.sessions}</li>
            </ul>
          ) : (
            <p className="muted small">Loading clinic details…</p>
          )}
        </div>

        <div className="foot-col">
          <h3 className="foot-head">Opening hours</h3>
          {clinic ? (
            <ul className="foot-links foot-hours">
              {clinic.hours.map((h) => (
                <li key={h.day} className={h.closed ? 'closed' : ''}>
                  <span>{h.day}</span>
                  <span className="mono">{h.hours}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted small">Mon – Sat</p>
          )}
        </div>
      </div>

      <div className="foot-legal">
        <span>© {new Date().getFullYear()} NetraCare Eye Clinic</span>
        <span className="muted">A fictional demo — not a real healthcare provider.</span>
      </div>
    </footer>
  )
}
