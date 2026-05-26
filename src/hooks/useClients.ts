import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { clientsApi } from '../api/clients.api'
import { User } from '../types'
import { QUERY_KEYS } from '../constants/queryKeys'

export function useClients() {
  return useQuery({
    queryKey: [QUERY_KEYS.CLIENTS],
    queryFn: () => clientsApi.list(),
    staleTime: 5 * 60 * 1000,
  })
}

export function useClient(clientId: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.CLIENTS, clientId],
    queryFn: () => clientsApi.get(clientId),
    enabled: !!clientId,
    staleTime: 5 * 60 * 1000,
  })
}

export function useCreateClient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<User>) => clientsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CLIENTS] })
    },
  })
}

export function useUpdateClient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<User> & { id: string }) => clientsApi.update(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CLIENTS] })
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CLIENTS, variables.id] })
    },
  })
}
