import apiClient from './apiClient'
import type { AuthUser } from './authServices'

export type User = AuthUser

const userServices = {
  getAllUser: async () => {
    const response = await apiClient.get<User[]>('/api/users')
    return response.data
  },

  createUser: async (userData: {
    first_name: string
    last_name: string
    email: string
    password: string
    gender: string
    role?: 'admin' | 'user'
  }) => {
    const response = await apiClient.post<User>('/api/users', userData)
    return response.data
  },

  getUserById: async (id: number) => {
    const response = await apiClient.get<User>(`/api/users/${id}`)
    return response.data
  },

  updateUser: async (
    id: number,
    userData: {
      first_name: string
      last_name: string
      email: string
      gender: string
      password?: string
      role?: 'admin' | 'user'
    }
  ) => {
    const response = await apiClient.put<User>(`/api/users/${id}`, userData)
    return response.data
  },

  deleteUser: async (id: number) => {
    const response = await apiClient.delete(`/api/users/${id}`)
    return response.data
  },
}

export default userServices
