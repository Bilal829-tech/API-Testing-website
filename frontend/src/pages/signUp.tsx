import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast, { Toaster } from 'react-hot-toast'
import UserForm from '../components/userForm'
import { useAuth } from '../context/AuthContext'

interface SignupForm {
  first_name: string
  last_name: string
  email: string
  password: string
  gender: string
}

const initialState: SignupForm = {
  first_name: '',
  last_name: '',
  email: '',
  password: '',
  gender: '',
}

function SignUp() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<SignupForm>(initialState)

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const run = async () => {
      try {
        setLoading(true)
        const user = await signup(formData)
        toast.success('Account created')
        navigate(user.role === 'admin' ? '/admin/users' : '/dashboard')
      } catch (err: unknown) {
        const message =
          (err as { response?: { data?: { error?: string } } })?.response?.data
            ?.error || 'Signup failed'
        toast.error(message)
      } finally {
        setLoading(false)
      }
    }
    run()
  }

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center gap-4 px-4 py-10">
      <UserForm
        formdata={formData}
        handleChange={handleChange}
        handleSubmit={handleSubmit}
        loading={loading}
        showPassword
        footer={
          <p className="signin">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        }
      />
      <Toaster position="top-center" />
    </div>
  )
}

export default SignUp
