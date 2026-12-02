import { Link, NavLink, useLocation } from 'react-router-dom'
import Logo from './Logo.jsx'

// Site header for every signed-out page: brand, primary nav, sign-in action.
// When a session is open (the public About page, 404) the links and the
// action point at the app instead.
export default function Header({ signedIn = false }) {
  const { pathname } = useLocation()

  const homeTo = signedIn ? '/app' : '/'
  const aboutTo = signedIn ? '/app/about' : '/about'
  // "Opening hours" lives on the landing page when signed out, and on the
  // in-app About page when the sidebar owns the navigation.
  const hoursTo = signedIn ? '/app/about#hours' : '/#hours'

  return (
    <header className="topbar">
      <Link to={homeTo} className="brand-link" aria-label="NetraCare home">
        <Logo />
      </Link>

      <nav className="top-nav" aria-label="Site">
        <NavLink to={homeTo} end className={({ isActive }) => (isActive ? 'top-on' : undefined)}>
          Home
        </NavLink>
        <NavLink to={aboutTo} className={({ isActive }) => (isActive ? 'top-on' : undefined)}>
          About
        </NavLink>
        <Link to={hoursTo}>Opening hours</Link>
      </nav>

      <div className="row">
        {pathname === '/login' ? (
          <Link className="btn btn-ghost btn-small" to="/">
            ← Home
          </Link>
        ) : signedIn ? (
          <Link className="btn btn-ghost btn-small" to="/app">
            Dashboard
          </Link>
        ) : (
          <Link className="btn btn-primary btn-small" to="/login">
            Sign in
          </Link>
        )}
      </div>
    </header>
  )
}
