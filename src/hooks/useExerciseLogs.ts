import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { logsApi } from '../api/logs.api'
import { ExerciseLog } from '../types'
import { QUERY_KEYS } from '../constants/queryKeys'

export function useExerciseLogs(clientId: string, weekId: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.EXERCISE_LOGS, clientId, weekId],
    queryFn: () => logsApi.getByWeek(clientId, weekId),
    enabled: !!clientId && !!weekId,
    staleTime: 2 * 60 * 1000,
  })
}

export function useSaveExerciseLog() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (log: Partial<ExerciseLog>) => logsApi.save(log),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EXERCISE_LOGS] })
    },
  })
}
