import axios from 'axios'
import { API_URL, API_TIMEOUT_MS, SESSION_TOKEN_KEY } from '../constants/config'
import { ApiResponse } from '../types'
import { getSecureItem } from '../utils/storage'

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: API_TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use(async (config) => {
  const token = await getSecureItem(SESSION_TOKEN_KEY)
  if (token && config.data) {
    config.data = { ...config.data, token }
  }
  return config
})

export async function callApi<T>(action: string, data?: object): Promise<T> {
  const token = await getSecureItem(SESSION_TOKEN_KEY)
  const response = await apiClient.post<ApiResponse<T>>('', {
    action,
    token,
    data: data || {},
  })

  if (!response.data.success) {
    throw new Error(response.data.error || 'Error desconocido')
  }

  return response.data.data as T
}

export default apiClient
