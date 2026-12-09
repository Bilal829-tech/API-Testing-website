import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { ChangeEvent, FormEvent } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import userService from '../services/userServices'
import UserForm from '../components/userForm'
import Loader from '../components/loader'
import { useAuth } from '../context/AuthContext'

interface FormUser {
  id: number
  first_name: string
  last_name: string
  email: string
  gender: string
  password: string
  role: 'admin' | 'user'
}

const emptyUser: FormUser = {
  id: 0,
  first_name: '',
  last_name: '',
  email: '',
  gender: '',
  password: '',
  role: 'user',
}

function Profile() {
  const { id } = useParams<{ id: string }>()
  const { user: authUser, setUser } = useAuth()
  const navigate = useNavigate()

  const isAdminCreate = id === 'new'
  const targetId = id && id !== 'new' ? Number(id) : authUser?.id
  const isEditMode = !isAdminCreate

  const [formUser, setFormUser] = useState<FormUser>(emptyUser)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isAdminCreate) {
      setFormUser(emptyUser)
      setLoading(false)
      return
    }

    if (!targetId) {
      setError('Missing user id')
      setLoading(false)
      return
    }

    const fetchUser = async () => {
      try {
        const data = await userService.getUserById(targetId)
        setFormUser({ ...data, password: '' })
      } catch (err) {
        setError('Unable to load user')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [id, targetId, isAdminCreate])

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormUser({
      ...formUser,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const run = async () => {
      try {
        setSaving(true)

        if (isAdminCreate) {
          if (!formUser.password) {
            toast.error('Password required')
            return
          }
          await userService.createUser({
            first_name: formUser.first_name,
            last_name: formUser.last_name,
            email: formUser.email,
            password: formUser.password,
            gender: formUser.gender,
            role: formUser.role,
          })
          toast.success('User created')
          navigate('/admin/users')
          return
        }

        const payload: {
          first_name: string
          last_name: string
          email: string
          gender: string
          password?: string
          role?: 'admin' | 'user'
        } = {
          first_name: formUser.first_name,
          last_name: formUser.last_name,
          email: formUser.email,
          gender: formUser.gender,
        }

        if (formUser.password) payload.password = formUser.password
        if (authUser?.role === 'admin') payload.role = formUser.role

        const updated = await userService.updateUser(formUser.id, payload)

        if (authUser?.id === updated.id) {
          setUser(updated)
          localStorage.setItem('user', JSON.stringify(updated))
        }

        toast.success('Profile updated')
        if (authUser?.role === 'admin' && id) {
          navigate('/admin/users')
        }
      } catch (err: unknown) {
        const message =
          (err as { response?: { data?: { error?: string } } })?.response?.data
            ?.error || 'Update failed'
        toast.error(message)
      } finally {
        setSaving(false)
      }
    }

    run()
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader />
      </div>
    )
  }

  if (error) {
    return <div className="p-8 text-center text-red-400">{error}</div>
  }

  const isAdminEditing = authUser?.role === 'admin' && Boolean(id)

  return (
    <>
      <div className="flex min-h-[80vh] items-center justify-center px-4 py-10">
        <UserForm
          formdata={formUser}
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          loading={saving}
          isEditMode={isEditMode}
          showPassword
          showRole={isAdminEditing || isAdminCreate}
        />
      </div>
      <Toaster position="top-center" />
    </>
  )
}

export default Profile
