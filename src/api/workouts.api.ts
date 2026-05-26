import { callApi } from './client'
import { WorkoutWeek, Exercise } from '../types'

export const workoutsApi = {
  getWeek: (clientId: string, weekId?: string) =>
    callApi<WorkoutWeek>('workouts.getWeek', { clientId, weekId }),

  createWeek: (data: Partial<WorkoutWeek>) =>
    callApi<WorkoutWeek>('workouts.createWeek', data),

  updateWeek: (data: Partial<WorkoutWeek> & { id: string }) =>
    callApi<WorkoutWeek>('workouts.updateWeek', data),

  addExercise: (data: Partial<Exercise>) =>
    callApi<Exercise>('workouts.addExercise', data),

  updateExercise: (data: Partial<Exercise> & { id: string }) =>
    callApi<Exercise>('workouts.updateExercise', data),

  deleteExercise: (exerciseId: string) =>
    callApi<void>('workouts.deleteExercise', { exerciseId }),
}
