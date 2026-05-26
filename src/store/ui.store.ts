import { create } from 'zustand'

interface UiState {
  isGlobalLoading: boolean
  globalError: string | null
  setGlobalLoading: (loading: boolean) => void
  setGlobalError: (error: string | null) => void
  clearError: () => void
}

export const useUiStore = create<UiState>((set) => ({
  isGlobalLoading: false,
  globalError: null,

  setGlobalLoading: (isGlobalLoading) => set({ isGlobalLoading }),
  setGlobalError: (globalError) => set({ globalError }),
  clearError: () => set({ globalError: null }),
}))
