import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { workoutsApi } from '../api/workouts.api'
import { logsApi } from '../api/logs.api'
import { WorkoutWeek, Exercise, ExerciseLog } from '../types'
import { QUERY_KEYS } from '../constants/queryKeys'

export function useWorkoutWeek(clientId: string, weekId?: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.WORKOUT_WEEK, clientId, weekId],
    queryFn: () => workoutsApi.getWeek(clientId, weekId),
    enabled: !!clientId,
    staleTime: 5 * 60 * 1000,
  })
}

export function useCreateWorkoutWeek() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<WorkoutWeek>) => workoutsApi.createWeek(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.WORKOUT_WEEK, variables.clientId] })
    },
  })
}

export function useAddExercise() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Exercise>) => workoutsApi.addExercise(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.WORKOUT_WEEK] })
    },
  })
}

export function useDeleteExercise() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (exerciseId: string) => workoutsApi.deleteExercise(exerciseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.WORKOUT_WEEK] })
    },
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
