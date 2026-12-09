import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast, { Toaster } from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      setLoading(true)
      const user = await login(email, password)
      toast.success('Login successful')
      navigate(user.role === 'admin' ? '/admin/users' : '/dashboard')
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || 'Login failed'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-white/15 bg-white/5 p-8 text-white shadow-xl backdrop-blur"
      >
        <h1 className="mb-2 text-3xl font-bold">Sign In</h1>
        <p className="mb-6 text-sm text-white/60">
          Practice login — admin or user account
        </p>

        <label className="mb-4 block">
          <span className="mb-1 block text-sm text-white/70">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-white/20 bg-black/30 px-3 py-2 outline-none focus:border-blue-500"
            placeholder="admin@test.com"
          />
        </label>

        <label className="mb-6 block">
          <span className="mb-1 block text-sm text-white/70">Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-white/20 bg-black/30 px-3 py-2 outline-none focus:border-blue-500"
            placeholder="admin123"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 py-2.5 font-semibold hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <p className="mt-4 text-center text-sm text-white/60">
          No account?{' '}
          <Link to="/signup" className="text-blue-400 hover:underline">
            Sign Up
          </Link>
        </p>

        <div className="mt-6 rounded-lg border border-white/10 bg-black/20 p-3 text-xs text-white/50">
          <p>Admin: admin@test.com / admin123</p>
          <p>User: cegleton0@mozilla.org / user123</p>
        </div>
      </form>
      <Toaster position="top-center" />
    </div>
  )
}

export default Login
