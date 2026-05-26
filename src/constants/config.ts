import Constants from 'expo-constants'

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Constants.expoConfig?.extra?.apiUrl as string) ||
  'https://script.google.com/macros/s/TU_DEPLOYMENT_ID/exec'

export const APP_NAME = process.env.EXPO_PUBLIC_APP_NAME || 'FitCoach'

export const SESSION_TOKEN_KEY = 'session_token'
export const USER_DATA_KEY = 'user_data'

export const API_TIMEOUT_MS = 15000
export const CACHE_STALE_TIME_MS = 5 * 60 * 1000
export const SESSION_DURATION_DAYS = 30
