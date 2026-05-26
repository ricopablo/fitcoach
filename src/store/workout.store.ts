import { create } from 'zustand'
import { WorkoutWeek, WorkoutDay, Exercise } from '../types'

interface WorkoutState {
  activeWeek: WorkoutWeek | null
  selectedDayNumber: number | null
  setActiveWeek: (week: WorkoutWeek | null) => void
  setSelectedDay: (dayNumber: number | null) => void
  updateDay: (day: WorkoutDay) => void
  updateExercise: (exercise: Exercise) => void
  addExercise: (dayId: string, exercise: Exercise) => void
  removeExercise: (dayId: string, exerciseId: string) => void
}

export const useWorkoutStore = create<WorkoutState>((set) => ({
  activeWeek: null,
  selectedDayNumber: null,

  setActiveWeek: (week) => set({ activeWeek: week }),
  setSelectedDay: (dayNumber) => set({ selectedDayNumber: dayNumber }),

  updateDay: (updatedDay) =>
    set((state) => {
      if (!state.activeWeek) return state
      return {
        activeWeek: {
          ...state.activeWeek,
          days: state.activeWeek.days.map((d) =>
            d.id === updatedDay.id ? updatedDay : d
          ),
        },
      }
    }),

  updateExercise: (updatedExercise) =>
    set((state) => {
      if (!state.activeWeek) return state
      return {
        activeWeek: {
          ...state.activeWeek,
          days: state.activeWeek.days.map((day) => ({
            ...day,
            exercises: day.exercises.map((ex) =>
              ex.id === updatedExercise.id ? updatedExercise : ex
            ),
          })),
        },
      }
    }),

  addExercise: (dayId, exercise) =>
    set((state) => {
      if (!state.activeWeek) return state
      return {
        activeWeek: {
          ...state.activeWeek,
          days: state.activeWeek.days.map((day) =>
            day.id === dayId
              ? { ...day, exercises: [...day.exercises, exercise] }
              : day
          ),
        },
      }
    }),

  removeExercise: (dayId, exerciseId) =>
    set((state) => {
      if (!state.activeWeek) return state
      return {
        activeWeek: {
          ...state.activeWeek,
          days: state.activeWeek.days.map((day) =>
            day.id === dayId
              ? { ...day, exercises: day.exercises.filter((ex) => ex.id !== exerciseId) }
              : day
          ),
        },
      }
    }),
}))
