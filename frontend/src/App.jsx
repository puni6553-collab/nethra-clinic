import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { api, getToken, setToken } from './api.js'
import Login from './screens/Login.jsx'
import Landing from './screens/Landing.jsx'
import PatientHome from './screens/PatientHome.jsx'
import StaffHome from './screens/StaffHome.jsx'
import DoctorHome from './screens/DoctorHome.jsx'
import Dashboard from './screens/Dashboard.jsx'
import About from './screens/About.jsx'
import NotFound from './screens/NotFound.jsx'
import Sidebar from './components/Sidebar.jsx'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'

const THEME_KEY = 'netracare.theme'

// Dark only: light mode was removed, so the theme is always applied as dark
// (any saved 'light' preference in localStorage is overwritten).
function applyTheme() {
  document.documentElement.setAttribute('data-theme', 'dark')
}

function setTitle(title) {
  useEffect(() => {
    document.title = title
  }, [title])
}

// Chrome for every signed-out page: skip link, header, content, footer.
function PublicShell({ me = null, title, contentClass, children }) {
  const location = useLocation()
  setTitle(title)

  // A "#hours" style link re-enters the shell client-side — scroll after render.
  useEffect(() => {
    if (location.hash) {
      requestAnimationFrame(() =>
        document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth' }),
      )
    }
  }, [location.pathname, location.hash])

  return (
    <div className="shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header signedIn={!!me} />
      <main className={contentClass} id="main-content">
        {children}
      </main>
      <Footer signedIn={!!me} />
    </div>
  )
}

// Chrome for the signed-in app: sidebar, top header, content, footer.
function AppShell({ me, onSignOut }) {
  const location = useLocation()
  const title =
    location.pathname === '/app/about' ? 'About · NetraCare'
    : location.pathname === '/app' ? 'Dashboard · NetraCare'
    : 'NetraCare'
  setTitle(title)

  // "#hours" style links land here too — scroll after render.
  useEffect(() => {
    if (location.hash) {
      requestAnimationFrame(() =>
        document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth' }),
      )
    }
  }, [location.pathname, location.hash])

  const pageName = location.pathname === '/app/about' ? 'About Us' : 'Dashboard'

  return (
    <div className="shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="layout">
        <Sidebar me={me} onSignOut={onSignOut} />

        <div className="main-col">
          <header className="app-topbar">
            <nav className="crumbs" aria-label="Breadcrumb">
              <span>NetraCare</span>
              <span aria-hidden="true">/</span>
              <strong>{pageName}</strong>
            </nav>
            <span className="app-topbar-date muted small">
              {new Date().toLocaleDateString(undefined, {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </span>
          </header>

          <main className="content" id="main-content">
            <Outlet />
          </main>

          <Footer signedIn />
        </div>
      </div>
    </div>
  )
}

function AppHome({ me }) {
  return (
    <div className="stack">
      <Dashboard me={me} />
      {me.role === 'patient' && <PatientHome me={me} />}
      {me.role === 'staff' && <StaffHome me={me} />}
      {me.role === 'doctor' && <DoctorHome me={me} />}
    </div>
  )
}

function AppRoutes({ me, booting, onSignIn, onSignOut }) {
  const navigate = useNavigate()

  function signIn(session) {
    onSignIn(session)
    navigate('/app', { replace: true })
  }

  function signOut() {
    onSignOut()
    navigate('/', { replace: true })
  }

  if (booting) {
    return (
      <div className="center muted">
        <span className="spinner" aria-hidden="true" /> Loading…
      </div>
    )
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          me ? (
            <Navigate to="/app" replace />
          ) : (
            <PublicShell title="NetraCare · Eye Clinic Appointments" contentClass="content landing">
              <Landing />
            </PublicShell>
          )
        }
      />
      <Route
        path="/login"
        element={
          me ? (
            <Navigate to="/app" replace />
          ) : (
            <PublicShell title="Sign in · NetraCare" contentClass="content narrow">
              <Login onSignIn={signIn} />
            </PublicShell>
          )
        }
      />
      <Route
        path="/about"
        element={
          <PublicShell me={me} title="About · NetraCare" contentClass="content">
            <About />
          </PublicShell>
        }
      />
      <Route
        path="/app"
        element={me ? <AppShell me={me} onSignOut={signOut} /> : <Navigate to="/login" replace />}
      >
        <Route index element={<AppHome me={me} />} />
        <Route path="about" element={<About />} />
      </Route>
      <Route
        path="*"
        element={
          <PublicShell me={me} title="Page not found · NetraCare" contentClass="content">
            <NotFound />
          </PublicShell>
        }
      />
    </Routes>
  )
}

export default function App() {
  const [me, setMe] = useState(null)
  const [booting, setBooting] = useState(true)

  useEffect(() => {
    applyTheme()
    localStorage.setItem(THEME_KEY, 'dark')
  }, [])

  // If we still hold a token, restore the session on reload.
  useEffect(() => {
    if (!getToken()) {
      setBooting(false)
      return
    }
    api
      .me()
      .then(setMe)
      .catch(() => setToken(null))
      .finally(() => setBooting(false))
  }, [])

  function signIn(session) {
    setToken(session.token)
    setMe(session)
  }

  function signOut() {
    setToken(null)
    setMe(null)
  }

  return (
    <BrowserRouter>
      <AppRoutes me={me} booting={booting} onSignIn={signIn} onSignOut={signOut} />
    </BrowserRouter>
  )
}
