import { callApi } from './client'
import { User } from '../types'

interface LoginResponse {
  token: string
  user: User
}

export const authApi = {
  login: (email: string, password: string) =>
    callApi<LoginResponse>('auth.login', { email, password }),

  logout: () => callApi<void>('auth.logout'),

  me: () => callApi<User>('auth.me'),
}
