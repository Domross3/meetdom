import { Link, NavLink, Outlet } from 'react-router-dom'
import { useTheme } from '@/components/layout/ThemeProvider'
import ScrollToTop from '@/components/layout/ScrollToTop'

const navItems = [
  ['home', '/'],
  ['timeline', '/timeline'],
  ['projects', '/projects'],
  ['writing', '/writing'],
]

export default function SiteLayout() {
  const { theme, toggleTheme } = useTheme()

  return (
    <>
      <ScrollToTop />
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="site-bar">
        <Link className="brand" to="/" aria-label="Dominic Ross home">
          <span className="status-light" />
          <span className="brand-name">dominic ross</span>
          <span className="brand-sub">· michigan</span>
        </Link>
        <div className="site-bar-right">
          <nav className="site-nav" aria-label="Primary navigation">
            {navItems.map(([label, to]) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) => (isActive ? 'active' : undefined)}
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <button className="theme-btn" type="button" onClick={toggleTheme}>
            <span>{theme === 'dark' ? '◐' : '○'}</span>
            <span>{theme}</span>
          </button>
        </div>
      </header>

      <Outlet />

      <footer className="site-footer">
        <div className="wrap wrap-wide footer-inner">
          <nav className="footer-nav" aria-label="Footer navigation">
            {navItems.map(([label, to]) => (
              <Link key={to} to={to}>
                {label}
              </Link>
            ))}
            <a href="mailto:michros@umich.edu">email</a>
            <a href="https://www.linkedin.com/in/dom-ross" target="_blank" rel="noreferrer">
              linkedin ↗
            </a>
          </nav>
          <div className="footer-signature">
            Dominic Ross · University of Michigan · EECS
          </div>
        </div>
      </footer>
    </>
  )
}
