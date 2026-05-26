import { callApi } from './client'
import { Booking } from '../types'

export const bookingsApi = {
  list: (data?: { clientId?: string; trainerId?: string }) =>
    callApi<Booking[]>('bookings.list', data),

  create: (data: Partial<Booking>) =>
    callApi<Booking>('bookings.create', data),

  update: (data: Partial<Booking> & { id: string }) =>
    callApi<Booking>('bookings.update', data),
}
