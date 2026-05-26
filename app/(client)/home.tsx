import { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Modal, TextInput, Alert,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { useAuthStore } from '../../src/store/auth.store'
import { useWorkoutWeek, useSaveExerciseLog } from '../../src/hooks/useWorkoutWeek'
import { COLORS } from '../../src/constants/colors'
import { getDayName } from '../../src/utils/date.utils'
import { Exercise } from '../../src/types'

const DAY_LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

function todayDayNumber() {
  const d = new Date().getDay()
  return d === 0 ? 7 : d
}

const RPE_COLORS: Record<number, string> = {
  1: '#D1FAE5', 2: '#A7F3D0', 3: '#FEF3C7', 4: '#FDE68A', 5: '#FECACA',
}
const RPE_LABELS: Record<number, string> = {
  1: 'Muy fácil', 2: 'Fácil', 3: 'Moderado', 4: 'Duro', 5: 'Al límite',
}

interface LogForm {
  weightUsed: string
  repsCompleted: string
  setsCompleted: string
  perceivedEffort: 1 | 2 | 3 | 4 | 5 | null
  clientNote: string
}

export default function ClientHome() {
  const insets = useSafeAreaInsets()
  const { user, logout } = useAuthStore()
  const [selectedDay, setSelectedDay] = useState(todayDayNumber())
  const [logExercise, setLogExercise] = useState<Exercise | null>(null)
  const [form, setForm] = useState<LogForm>({
    weightUsed: '', repsCompleted: '', setsCompleted: '', perceivedEffort: null, clientNote: '',
  })

  const { data: week, isLoading, isError, refetch } = useWorkoutWeek(user?.id ?? '')
  const { mutateAsync: saveLog, isPending: saving } = useSaveExerciseLog()

  const today = new Date()
  const currentDay = week?.days.find(d => d.dayNumber === selectedDay)

  function openLogModal(exercise: Exercise) {
    setForm({
      weightUsed: exercise.weight,
      repsCompleted: exercise.reps,
      setsCompleted: String(exercise.sets),
      perceivedEffort: null,
      clientNote: '',
    })
    setLogExercise(exercise)
  }

  async function handleSaveLog() {
    if (!logExercise || !user) return
    if (!form.weightUsed || !form.repsCompleted || !form.setsCompleted) {
      Alert.alert('Campos requeridos', 'Rellena peso, reps y series')
      return
    }
    try {
      await saveLog({
        exerciseId: logExercise.id,
        clientId: user.id,
        date: new Date().toISOString().split('T')[0],
        weightUsed: form.weightUsed,
        repsCompleted: form.repsCompleted,
        setsCompleted: parseInt(form.setsCompleted, 10),
        completed: true,
        clientNote: form.clientNote || undefined,
        perceivedEffort: form.perceivedEffort ?? undefined,
      })
      setLogExercise(null)
    } catch {
      Alert.alert('Error', 'No se pudo guardar el registro')
    }
  }

  function handleLogout() {
    logout()
    router.replace('/(auth)/login')
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hola, {user?.name?.split(' ')[0]} 💪</Text>
          <Text style={styles.date}>
            {getDayName(today)}, {today.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}
          </Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.7}>
          <Text style={styles.logoutText}>Salir</Text>
        </TouchableOpacity>
      </View>

      {/* Day selector */}
      <View style={styles.daySelector}>
        {DAY_LABELS.map((label, i) => {
          const dayNum = i + 1
          const isSelected = selectedDay === dayNum
          const isToday = todayDayNumber() === dayNum
          return (
            <TouchableOpacity
              key={dayNum}
              style={[styles.dayBtn, isSelected && styles.dayBtnSelected, isToday && !isSelected && styles.dayBtnToday]}
              onPress={() => setSelectedDay(dayNum)}
              activeOpacity={0.7}
            >
              <Text style={[styles.dayBtnText, isSelected && styles.dayBtnTextSelected, isToday && !isSelected && styles.dayBtnTextToday]}>
                {label}
              </Text>
            </TouchableOpacity>
          )
        })}
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isLoading && <ActivityIndicator color={COLORS.primary} style={{ marginTop: 48 }} size="large" />}

        {isError && !isLoading && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>Sin rutina activa</Text>
            <Text style={styles.emptyText}>Tu entrenador aún no ha asignado entrenamiento para esta semana</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => refetch()} activeOpacity={0.8}>
              <Text style={styles.retryText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        )}

        {!isLoading && week && currentDay && (
          <>
            <View style={styles.dayHeader}>
              <Text style={styles.dayTitle}>{currentDay.dayName}</Text>
              <Text style={styles.muscleGroup}>
                {currentDay.isRestDay ? 'Día de descanso' : currentDay.muscleGroup}
              </Text>
            </View>

            {currentDay.isRestDay ? (
              <View style={styles.restDay}>
                <Text style={styles.restEmoji}>😴</Text>
                <Text style={styles.restTitle}>Descansa hoy</Text>
                <Text style={styles.restText}>La recuperación es parte del entrenamiento</Text>
              </View>
            ) : currentDay.exercises.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No hay ejercicios para este día</Text>
              </View>
            ) : (
              currentDay.exercises
                .sort((a, b) => a.order - b.order)
                .map((ex, index) => (
                  <View key={ex.id} style={styles.exerciseCard}>
                    <View style={styles.exerciseNum}>
                      <Text style={styles.exerciseNumText}>{index + 1}</Text>
                    </View>
                    <View style={styles.exerciseInfo}>
                      <Text style={styles.exerciseName}>{ex.name}</Text>
                      <Text style={styles.exerciseDetail}>
                        {ex.sets} series × {ex.reps} reps · {ex.weight}
                      </Text>
                      {ex.restSeconds > 0 && (
                        <Text style={styles.exerciseRest}>Descanso: {ex.restSeconds}s</Text>
                      )}
                      {ex.notes && (
                        <Text style={styles.exerciseNotes}>{ex.notes}</Text>
                      )}
                    </View>
                    <TouchableOpacity
                      style={styles.logBtn}
                      onPress={() => openLogModal(ex)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.logBtnText}>+</Text>
                    </TouchableOpacity>
                  </View>
                ))
            )}
          </>
        )}
      </ScrollView>

      {/* Exercise Log Modal */}
      <Modal
        visible={!!logExercise}
        animationType="slide"
        transparent
        onRequestClose={() => setLogExercise(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { paddingBottom: insets.bottom + 16 }]}>
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} numberOfLines={1}>{logExercise?.name}</Text>
              <TouchableOpacity onPress={() => setLogExercise(null)} style={styles.modalClose}>
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.formRow}>
                <View style={styles.formField}>
                  <Text style={styles.formLabel}>Peso</Text>
                  <TextInput
                    style={styles.formInput}
                    value={form.weightUsed}
                    onChangeText={v => setForm(f => ({ ...f, weightUsed: v }))}
                    placeholder="ej. 60kg"
                    placeholderTextColor={COLORS.textSecondary}
                  />
                </View>
                <View style={styles.formField}>
                  <Text style={styles.formLabel}>Reps</Text>
                  <TextInput
                    style={styles.formInput}
                    value={form.repsCompleted}
                    onChangeText={v => setForm(f => ({ ...f, repsCompleted: v }))}
                    placeholder="ej. 10"
                    placeholderTextColor={COLORS.textSecondary}
                    keyboardType="default"
                  />
                </View>
                <View style={styles.formField}>
                  <Text style={styles.formLabel}>Series</Text>
                  <TextInput
                    style={styles.formInput}
                    value={form.setsCompleted}
                    onChangeText={v => setForm(f => ({ ...f, setsCompleted: v }))}
                    placeholder="ej. 4"
                    placeholderTextColor={COLORS.textSecondary}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <Text style={styles.formLabel}>Esfuerzo percibido</Text>
              <View style={styles.rpeRow}>
                {([1, 2, 3, 4, 5] as const).map(n => (
                  <TouchableOpacity
                    key={n}
                    style={[styles.rpeBtn, { backgroundColor: RPE_COLORS[n] }, form.perceivedEffort === n && styles.rpeBtnSelected]}
                    onPress={() => setForm(f => ({ ...f, perceivedEffort: n }))}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.rpeBtnNum}>{n}</Text>
                    <Text style={styles.rpeBtnLabel}>{RPE_LABELS[n]}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.formLabel, { marginTop: 12 }]}>Nota (opcional)</Text>
              <TextInput
                style={[styles.formInput, styles.formInputMulti]}
                value={form.clientNote}
                onChangeText={v => setForm(f => ({ ...f, clientNote: v }))}
                placeholder="Cómo te fue, observaciones..."
                placeholderTextColor={COLORS.textSecondary}
                multiline
                numberOfLines={3}
              />

              <TouchableOpacity
                style={[styles.saveBtn, saving && styles.saveBtnLoading]}
                onPress={handleSaveLog}
                disabled={saving}
                activeOpacity={0.85}
              >
                {saving
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={styles.saveBtnText}>Guardar registro</Text>
                }
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  greeting: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  date: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2, textTransform: 'capitalize' },
  logoutBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  logoutText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  daySelector: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 6,
  },
  dayBtn: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  dayBtnSelected: { backgroundColor: COLORS.primary },
  dayBtnToday: { borderWidth: 1.5, borderColor: COLORS.primary },
  dayBtnText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  dayBtnTextSelected: { color: '#fff' },
  dayBtnTextToday: { color: COLORS.primary },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  dayHeader: { marginBottom: 16 },
  dayTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  muscleGroup: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  restDay: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  restEmoji: { fontSize: 48, marginBottom: 12 },
  restTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  restText: { fontSize: 14, color: COLORS.textSecondary, marginTop: 6, textAlign: 'center' },
  exerciseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  exerciseNum: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseNumText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  exerciseInfo: { flex: 1, marginLeft: 12 },
  exerciseName: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  exerciseDetail: { fontSize: 13, color: COLORS.textSecondary, marginTop: 3 },
  exerciseRest: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  exerciseNotes: {
    fontSize: 12,
    color: COLORS.primary,
    marginTop: 4,
    fontStyle: 'italic',
  },
  logBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  logBtnText: { color: '#fff', fontSize: 22, fontWeight: '300', lineHeight: 30 },
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 32,
  },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  emptyText: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
  retryBtn: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
  },
  retryText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '90%',
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  modalClose: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseText: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '600' },
  formRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  formField: { flex: 1 },
  formLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  formInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: COLORS.text,
  },
  formInputMulti: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: 10,
    marginBottom: 16,
  },
  rpeRow: { flexDirection: 'row', gap: 6, marginBottom: 4 },
  rpeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  rpeBtnSelected: { borderColor: COLORS.text },
  rpeBtnNum: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  rpeBtnLabel: { fontSize: 9, color: COLORS.textSecondary, marginTop: 2, textAlign: 'center' },
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveBtnLoading: { opacity: 0.7 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
})
