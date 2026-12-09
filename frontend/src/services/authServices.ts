import apiClient from './apiClient'

export interface AuthUser {
  id: number
  first_name: string
  last_name: string
  email: string
  gender: string
  role: 'admin' | 'user'
}

const authServices = {
  login: async (email: string, password: string) => {
    const response = await apiClient.post<{ token: string; user: AuthUser }>(
      '/api/auth/login',
      { email, password }
    )
    return response.data
  },

  signup: async (userData: {
    first_name: string
    last_name: string
    email: string
    password: string
    gender: string
  }) => {
    const response = await apiClient.post<{ token: string; user: AuthUser }>(
      '/api/auth/signup',
      userData
    )
    return response.data
  },

  me: async () => {
    const response = await apiClient.get<AuthUser>('/api/auth/me')
    return response.data
  },
}

export default authServices
