import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import toast, { Toaster } from 'react-hot-toast'
import Loader from '../components/loader'
import userService from '../services/userServices'
import type { User } from '../services/userServices'

function Users() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true)
        const data = await userService.getAllUser()
        setUsers([...data].reverse())
      } catch (error) {
        console.log('Error:', error)
        toast.error('Failed to load users')
      } finally {
        setLoading(false)
      }
    }
    fetchUsers()
  }, [])

  const deleteUser = async (id: number) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this user?')
    if (!confirmDelete) return

    try {
      await userService.deleteUser(id)
      setUsers((prev) => prev.filter((user) => user.id !== id))
      toast.success('User deleted')
    } catch (error) {
      console.log(error)
      toast.error('Delete failed')
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader />
      </div>
    )
  }

  return (
    <>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 pt-8">
        <h1 className="text-2xl font-bold text-white">Manage Users</h1>
        <Link
          to="/admin/users/new"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Add User
        </Link>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 p-4 md:grid-cols-3">
        {users.map((user) => (
          <div
            key={user.id}
            className="rounded-xl border border-white/20 bg-white/10 p-4 text-white backdrop-blur-sm transition-all hover:-translate-y-1"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="mb-1 text-lg font-semibold">
                  {user.first_name} {user.last_name}
                </h2>
                <span className="rounded bg-blue-500/20 px-2 py-0.5 text-xs text-blue-300">
                  {user.role}
                </span>
              </div>
              <div className="flex gap-2">
                <Link
                  to={`/admin/users/${user.id}`}
                  className="rounded-2xl border-2 bg-indigo-900 px-3 py-1 transition-all hover:-translate-y-1 hover:scale-105"
                >
                  Edit
                </Link>
                <button
                  onClick={() => deleteUser(user.id)}
                  className="rounded-2xl border-2 px-3 py-1 transition-all hover:-translate-y-1 hover:scale-105 hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
            <p className="mt-2 text-sm text-white/70">{user.email}</p>
            <p className="text-sm text-white/50">{user.gender}</p>
          </div>
        ))}
      </div>
      <Toaster position="top-center" />
    </>
  )
}

export default Users
