import { callApi } from './client'
import { User } from '../types'

export const clientsApi = {
  list: () =>
    callApi<User[]>('clients.list'),

  get: (clientId: string) =>
    callApi<User>('clients.get', { clientId }),

  create: (data: Partial<User>) =>
    callApi<User>('clients.create', data),

  update: (data: Partial<User> & { id: string }) =>
    callApi<User>('clients.update', data),
}
