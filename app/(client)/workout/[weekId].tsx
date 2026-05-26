import { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useAuthStore } from '../../../src/store/auth.store'
import { useWorkoutWeek } from '../../../src/hooks/useWorkoutWeek'
import { COLORS } from '../../../src/constants/colors'

const DAY_LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

export default function WorkoutWeekView() {
  const insets = useSafeAreaInsets()
  const { weekId } = useLocalSearchParams<{ weekId: string }>()
  const { user } = useAuthStore()
  const [selectedDay, setSelectedDay] = useState(1)

  const { data: week, isLoading, isError } = useWorkoutWeek(user?.id ?? '', weekId)
  const currentDay = week?.days.find(d => d.dayNumber === selectedDay)

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Text style={styles.backText}>‹ Volver</Text>
        </TouchableOpacity>
        {week && <Text style={styles.headerTitle}>Semana {week.weekNumber}</Text>}
      </View>

      {isLoading && <ActivityIndicator color={COLORS.primary} style={{ marginTop: 60 }} size="large" />}
      {isError && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No se pudo cargar la semana</Text>
        </View>
      )}

      {!isLoading && week && (
        <>
          <View style={styles.daySelector}>
            {DAY_LABELS.map((label, i) => {
              const dayNum = i + 1
              const isSelected = selectedDay === dayNum
              return (
                <TouchableOpacity
                  key={dayNum}
                  style={[styles.dayBtn, isSelected && styles.dayBtnSelected]}
                  onPress={() => setSelectedDay(dayNum)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.dayBtnText, isSelected && styles.dayBtnTextSelected]}>{label}</Text>
                </TouchableOpacity>
              )
            })}
          </View>

          <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {currentDay && (
              <>
                <View style={styles.dayHeader}>
                  <Text style={styles.dayTitle}>{currentDay.dayName}</Text>
                  <Text style={styles.muscleGroup}>
                    {currentDay.isRestDay ? 'Descanso' : currentDay.muscleGroup}
                  </Text>
                </View>

                {currentDay.isRestDay ? (
                  <View style={styles.restCard}>
                    <Text style={styles.restEmoji}>😴</Text>
                    <Text style={styles.restText}>Día de descanso</Text>
                  </View>
                ) : currentDay.exercises.length === 0 ? (
                  <Text style={styles.emptyText}>Sin ejercicios para este día</Text>
                ) : (
                  currentDay.exercises
                    .sort((a, b) => a.order - b.order)
                    .map((ex, i) => (
                      <View key={ex.id} style={styles.exCard}>
                        <View style={styles.exNum}>
                          <Text style={styles.exNumText}>{i + 1}</Text>
                        </View>
                        <View style={styles.exBody}>
                          <Text style={styles.exName}>{ex.name}</Text>
                          <Text style={styles.exDetail}>{ex.sets} × {ex.reps} · {ex.weight}</Text>
                          {ex.restSeconds > 0 && <Text style={styles.exRest}>Descanso {ex.restSeconds}s</Text>}
                          {ex.notes ? <Text style={styles.exNotes}>{ex.notes}</Text> : null}
                        </View>
                      </View>
                    ))
                )}
              </>
            )}
          </ScrollView>
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  backBtn: { paddingRight: 8 },
  backText: { fontSize: 17, color: COLORS.primary, fontWeight: '600' },
  headerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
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
  dayBtnText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  dayBtnTextSelected: { color: '#fff' },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  dayHeader: { marginBottom: 16 },
  dayTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  muscleGroup: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  restCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
  },
  restEmoji: { fontSize: 40, marginBottom: 10 },
  restText: { fontSize: 16, color: COLORS.textSecondary, fontWeight: '600' },
  exCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
  exNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  exNumText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  exBody: { flex: 1, marginLeft: 12 },
  exName: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  exDetail: { fontSize: 13, color: COLORS.textSecondary, marginTop: 3 },
  exRest: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  exNotes: { fontSize: 12, color: COLORS.primary, marginTop: 4, fontStyle: 'italic' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 15, color: COLORS.textSecondary, textAlign: 'center' },
})
