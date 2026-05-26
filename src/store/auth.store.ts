import { create } from 'zustand'
import { User } from '../types'
import { SESSION_TOKEN_KEY, USER_DATA_KEY } from '../constants/config'
import { getSecureItem, setSecureItem, deleteSecureItem } from '../utils/storage'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (user: User, token: string) => Promise<void>
  logout: () => Promise<void>
  loadSession: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (user, token) => {
    await setSecureItem(SESSION_TOKEN_KEY, token)
    await setSecureItem(USER_DATA_KEY, JSON.stringify(user))
    set({ user, isAuthenticated: true })
  },

  logout: async () => {
    await deleteSecureItem(SESSION_TOKEN_KEY)
    await deleteSecureItem(USER_DATA_KEY)
    set({ user: null, isAuthenticated: false })
  },

  loadSession: async () => {
    try {
      const userData = await getSecureItem(USER_DATA_KEY)
      const token = await getSecureItem(SESSION_TOKEN_KEY)
      if (userData && token) {
        set({ user: JSON.parse(userData), isAuthenticated: true })
      }
    } finally {
      set({ isLoading: false })
    }
  },
}))
