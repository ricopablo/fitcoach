import { useEffect } from 'react'
import { Stack, router } from 'expo-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { useAuthStore } from '../src/store/auth.store'

const queryClient = new QueryClient()

export default function RootLayout() {
  const { isAuthenticated, isLoading, loadSession, user } = useAuthStore()

  useEffect(() => {
    loadSession()
  }, [])

  useEffect(() => {
    if (isLoading) return
    if (!isAuthenticated) {
      router.replace('/(auth)/login')
    } else if (user?.role === 'trainer') {
      router.replace('/(trainer)/dashboard')
    } else {
      router.replace('/(client)/home')
    }
  }, [isAuthenticated, isLoading, user])

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <Stack screenOptions={{ headerShown: false }} />
      </QueryClientProvider>
    </SafeAreaProvider>
  )
}
