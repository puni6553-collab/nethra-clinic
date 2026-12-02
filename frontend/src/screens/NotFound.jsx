import { Link } from 'react-router-dom'

// Unknown URL — the router's catch-all.
export default function NotFound() {
  return (
    <div className="notfound">
      <span className="notfound-code">404</span>
      <h1 className="title">Page not found</h1>
      <p className="muted">
        The page you were looking for does not exist — it may have moved, or the link is
        out of date.
      </p>
      <div className="hero-actions">
        <Link className="btn btn-primary" to="/">
          Back to home
        </Link>
        <Link className="btn" to="/login">
          Sign in
        </Link>
      </div>
    </div>
  )
}
