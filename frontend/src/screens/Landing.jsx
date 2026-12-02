import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import StarRating from '../components/StarRating.jsx'
import ReviewsModal, { REVIEWS } from '../components/ReviewsModal.jsx'

// What a visitor sees before they ever log in: the poster version of the
// clinic, straight from the public GET /api/clinic (no token, no patient
// data). One job — show what NetraCare is and hand over to the login form.
const AVATARS = ['/avatar-1.svg', '/avatar-2.svg', '/avatar-3.svg', '/avatar-4.svg']

const FEATURES = [
  {
    title: 'Rules checked before you book',
    text: 'Every clinic rule — windows, cutoffs, double-bookings, closed days — runs before a slot is ever held. No surprises at the desk.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M8.8 12.2l2.2 2.2 4.2-4.6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: 'Red-flag safety screen',
    text: 'Symptoms you type are screened first. Urgent answers are flagged straight away and jump the queue for same-day attention.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 20.5S5 16.2 5 11a3.9 3.9 0 0 1 7-2.4A3.9 3.9 0 0 1 19 11c0 5.2-7 9.5-7 9.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M7.5 12h2.2l1.3-2.3L13 14l1.2-2h2.3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: 'Ask in plain words',
    text: 'The assistant finds free times, books, cancels and reschedules for you — and nothing changes until you press Confirm.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h-1A2.5 2.5 0 0 1 4 13.5v-7Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M8.5 10h7M8.5 13h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Follow-ups that keep up',
    text: 'New visits and follow-ups have their own lengths and rules — and if a doctor goes on leave, staff rebook you without the runaround.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="5.5" width="16" height="14.5" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M4 10h16M8.5 3v4M15.5 3v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <rect x="7.5" y="13" width="4" height="3.5" rx="1" fill="currentColor" />
      </svg>
    ),
  },
]

const STEPS = [
  {
    title: 'Tell us what you need',
    text: 'Sign in with a mobile number, pick a doctor and a visit type — new or follow-up.',
  },
  {
    title: 'We check every rule',
    text: 'Booking windows, cutoffs, session times and a red-flag symptom screen run before anything is held.',
  },
  {
    title: 'You confirm, you are booked',
    text: 'See the slot, press confirm, done. Reschedule any time from your dashboard or the chat assistant.',
  },
]

export default function Landing() {
  const [clinic, setClinic] = useState(null)
  const [error, setError] = useState('')
  const [showReviews, setShowReviews] = useState(false)

  useEffect(() => {
    api
      .clinic()
      .then(setClinic)
      .catch((err) => setError(err.message))
  }, [])

  return (
    <>
      {error && <div className="alert">{error}</div>}

      <section className="hero hero-split">
        <div className="hero-copy">
          <p className="hero-kicker">Eye care, booked in minutes</p>
          <h1 className="hero-title">{clinic ? clinic.name : 'NetraCare'}</h1>
          <p className="hero-tagline">
            {clinic
              ? clinic.tagline
              : 'A calm, careful eye clinic — with every rule checked before you book.'}
          </p>
          <p className="hero-intro">{clinic && clinic.intro}</p>

          <button
            className="hero-rating"
            onClick={() => setShowReviews(true)}
            aria-label="Read patient reviews"
            title="Read patient reviews"
          >
            <StarRating score={4.5} />
            <span className="hero-rating-num">4.5</span>
            <span className="muted small">patient rating · see reviews</span>
          </button>

          <div className="hero-actions">
            <Link className="btn btn-primary btn-big" to="/login">
              Book an appointment
            </Link>
            <Link className="btn btn-big" to="/#hours">
              Opening hours
            </Link>
          </div>

          {clinic && (
            <div className="hero-facts">
              <div className="hero-fact">
                <span className="hero-fact-num">{clinic.doctors.length}</span>
                <span className="hero-fact-label">Doctors</span>
              </div>
              <div className="hero-fact">
                <span className="hero-fact-num">{clinic.visit_length.new}′</span>
                <span className="hero-fact-label">New visit</span>
              </div>
              <div className="hero-fact">
                <span className="hero-fact-num">{clinic.visit_length.follow_up}′</span>
                <span className="hero-fact-label">Follow-up</span>
              </div>
            </div>
          )}
        </div>

        <div className="hero-art" aria-hidden="true">
          <img src="/hero.svg" alt="" width="640" height="520" />
        </div>
      </section>

      {!clinic && !error && (
        <p className="muted center">
          <span className="spinner" aria-hidden="true" /> Loading clinic information…
        </p>
      )}

      {clinic && (
        <>
          <section className="section-block" id="why">
            <div className="section-head">
              <div>
                <p className="section-kicker">Why NetraCare</p>
                <h2 className="section-title">Care that double-checks itself</h2>
              </div>
            </div>
            <div className="feature-grid">
              {FEATURES.map((f) => (
                <article className="feature-card" key={f.title}>
                  <span className="feature-icon">{f.icon}</span>
                  <h3 className="feature-title">{f.title}</h3>
                  <p className="muted small">{f.text}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="section-block" id="doctors">
            <div className="section-head">
              <div>
                <p className="section-kicker">Our team</p>
                <h2 className="section-title">Doctors you can book today</h2>
              </div>
              <Link className="btn btn-small" to="/about">
                About the clinic
              </Link>
            </div>
            <div className="doc-grid">
              {clinic.doctors.map((d, i) => (
                <div className="doc-tile" key={d.doctor_id}>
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
                    <button
                      className="doc-rating"
                      onClick={() => setShowReviews(true)}
                      aria-label={`Read reviews, ${d.name}`}
                      title="Read patient reviews"
                    >
                      <StarRating score={4.5} />
                      <span className="small">4.5</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="section-block" id="how">
            <div className="section-head">
              <div>
                <p className="section-kicker">How it works</p>
                <h2 className="section-title">Three steps, one calm visit</h2>
              </div>
            </div>
            <div className="steps">
              {STEPS.map((s, i) => (
                <div className="step" key={s.title}>
                  <span className="step-num">{i + 1}</span>
                  <h3 className="feature-title">{s.title}</h3>
                  <p className="muted small">{s.text}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="landing-cols">
            <section className="card landing-card" id="hours">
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

            <section className="card landing-card" id="visit">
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
              </div>
              <div className="hero-actions">
                <Link className="btn btn-primary" to="/login">
                  Book an appointment
                </Link>
              </div>
            </section>
          </div>

          <section className="section-block" id="reviews">
            <div className="section-head">
              <div>
                <p className="section-kicker">Patient stories</p>
                <h2 className="section-title">What patients say</h2>
              </div>
              <button className="btn btn-small" onClick={() => setShowReviews(true)}>
                See all {REVIEWS.length} reviews
              </button>
            </div>
            <div className="quote-grid">
              {REVIEWS.slice(0, 3).map((r) => (
                <figure className="quote-card" key={r.name}>
                  <StarRating score={r.score} />
                  <blockquote className="quote-text">“{r.text}”</blockquote>
                  <figcaption className="quote-by">
                    <span className="review-name">{r.name}</span>
                    <span className="muted small">{r.date}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>

          <section className="cta-band">
            <div>
              <h2 className="cta-title">Ready when you are</h2>
              <p className="muted">
                Patients, staff and doctors all sign in through the same door.
              </p>
            </div>
            <Link className="btn btn-primary btn-big" to="/login">
              Book an appointment
            </Link>
          </section>
        </>
      )}

      <ReviewsModal open={showReviews} onClose={() => setShowReviews(false)} />
    </>
  )
}
