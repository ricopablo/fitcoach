import { SESSION_TOKEN_KEY, USER_DATA_KEY } from '../constants/config'
import { getSecureItem, deleteSecureItem } from './storage'

export async function getStoredToken(): Promise<string | null> {
  return getSecureItem(SESSION_TOKEN_KEY)
}

export async function clearSession(): Promise<void> {
  await deleteSecureItem(SESSION_TOKEN_KEY)
  await deleteSecureItem(USER_DATA_KEY)
}

export function isTokenExpired(expiresAt: string): boolean {
  return new Date(expiresAt) < new Date()
}
