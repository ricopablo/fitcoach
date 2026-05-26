import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { bookingsApi } from '../api/bookings.api'
import { Booking } from '../types'
import { QUERY_KEYS } from '../constants/queryKeys'

export function useBookings(filters?: { clientId?: string; trainerId?: string }) {
  return useQuery({
    queryKey: [QUERY_KEYS.BOOKINGS, filters],
    queryFn: () => bookingsApi.list(filters),
    staleTime: 5 * 60 * 1000,
  })
}

export function useCreateBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Booking>) => bookingsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.BOOKINGS] })
    },
  })
}

export function useUpdateBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Booking> & { id: string }) => bookingsApi.update(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.BOOKINGS] })
    },
  })
}
