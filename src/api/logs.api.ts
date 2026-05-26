import { callApi } from './client'
import { ExerciseLog } from '../types'

export const logsApi = {
  save: (log: Partial<ExerciseLog>) =>
    callApi<ExerciseLog>('logs.save', log),

  getByWeek: (clientId: string, weekId: string) =>
    callApi<ExerciseLog[]>('logs.getByWeek', { clientId, weekId }),
}
