import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `relative px-1 py-1 transition-colors ${
    isActive
      ? 'font-semibold text-blue-400 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-blue-400'
      : 'text-white/70 hover:text-blue-400'
  }`

function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="bg-black/30 text-white shadow-md backdrop-blur-sm">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="text-2xl font-bold">
          API Testing
        </Link>

        <ul className="flex gap-6">
          <li>
            <NavLink to="/" end className={linkClass}>
              Home
            </NavLink>
          </li>

          {user && (
            <li>
              <NavLink to="/dashboard" className={linkClass}>
                Dashboard
              </NavLink>
            </li>
          )}

          {user?.role === 'admin' && (
            <li>
              <NavLink
                to="/admin/users"
                className={() =>
                  linkClass({ isActive: pathname.startsWith('/admin/users') })
                }
              >
                Users
              </NavLink>
            </li>
          )}

          {user && (
            <li>
              <NavLink to="/profile" end className={linkClass}>
                Profile
              </NavLink>
            </li>
          )}
        </ul>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden text-sm text-white/60 sm:inline">
                {user.first_name} ({user.role})
              </span>
              <button
                onClick={handleLogout}
                className="rounded-md border border-white/20 px-4 py-2 hover:bg-white/10"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `rounded-md border px-4 py-2 transition ${
                    isActive
                      ? 'border-blue-400 bg-blue-600/20 text-blue-300'
                      : 'border-white/20 hover:bg-white/10'
                  }`
                }
              >
                Sign In
              </NavLink>
              <NavLink
                to="/signup"
                className={({ isActive }) =>
                  `rounded-md px-4 py-2 text-white transition ${
                    isActive ? 'bg-blue-500 ring-2 ring-blue-300' : 'bg-blue-600 hover:bg-blue-700'
                  }`
                }
              >
                Sign Up
              </NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Header
