import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Dashboard() {
  const { user } = useAuth()

  if (!user) return null

  return (
    <div className="mx-auto max-w-3xl px-6 py-16 text-white">
      <h1 className="text-4xl font-bold">Welcome, {user.first_name}</h1>
      <p className="mt-3 text-white/60">
        You are logged in as <span className="text-blue-400">{user.role}</span>
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link
          to="/profile"
          className="rounded-xl border border-white/15 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-blue-500/50"
        >
          <h2 className="text-xl font-semibold">My Profile</h2>
          <p className="mt-2 text-sm text-white/50">View and update your details</p>
        </Link>

        {user.role === 'admin' && (
          <Link
            to="/admin/users"
            className="rounded-xl border border-white/15 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-blue-500/50"
          >
            <h2 className="text-xl font-semibold">Manage Users</h2>
            <p className="mt-2 text-sm text-white/50">Admin: create, edit, delete users</p>
          </Link>
        )}
      </div>

      <div className="mt-8 rounded-xl border border-white/10 bg-black/20 p-5 text-sm text-white/70">
        <p>
          <span className="text-white/40">Email:</span> {user.email}
        </p>
        <p className="mt-1">
          <span className="text-white/40">Gender:</span> {user.gender}
        </p>
      </div>
    </div>
  )
}

export default Dashboard
