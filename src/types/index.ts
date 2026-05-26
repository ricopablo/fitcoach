export type UserRole = 'trainer' | 'client'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  phone?: string
  avatarUrl?: string
  trainerId?: string
  isActive: boolean
  createdAt: string
}

export interface Session {
  userId: string
  role: UserRole
  token: string
  expiresAt: string
}

export interface WorkoutWeek {
  id: string
  clientId: string
  weekNumber: number
  startDate: string
  endDate: string
  status: 'draft' | 'active' | 'completed'
  notes?: string
  days: WorkoutDay[]
}

export interface WorkoutDay {
  id: string
  weekId: string
  dayNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7
  dayName: string
  muscleGroup: string
  isRestDay: boolean
  exercises: Exercise[]
}

export interface Exercise {
  id: string
  dayId: string
  name: string
  sets: number
  reps: string
  weight: string
  restSeconds: number
  notes?: string
  order: number
}

export interface ExerciseLog {
  id: string
  exerciseId: string
  clientId: string
  date: string
  weightUsed: string
  repsCompleted: string
  setsCompleted: number
  completed: boolean
  clientNote?: string
  perceivedEffort?: 1 | 2 | 3 | 4 | 5
}

export interface Booking {
  id: string
  clientId: string
  trainerId: string
  date: string
  time: string
  duration: number
  type: 'presencial' | 'online' | 'seguimiento'
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  notes?: string
}

export interface ProgressResult {
  id: string
  clientId: string
  date: string
  metric: 'weight' | 'bodyfat' | 'muscle_mass' | 'chest' | 'waist' | 'hip' | 'thigh' | 'arm' | 'custom'
  metricLabel: string
  value: number
  unit: string
  notes?: string
  measuredBy: 'client' | 'trainer'
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}
