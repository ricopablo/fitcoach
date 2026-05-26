import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useClient } from '../../../src/hooks/useClients'
import { useWorkoutWeek } from '../../../src/hooks/useWorkoutWeek'
import { COLORS } from '../../../src/constants/colors'
import { WorkoutDay } from '../../../src/types'

function DayRow({ day }: { day: WorkoutDay }) {
  const count = day.exercises.length
  return (
    <View style={styles.dayRow}>
      <View style={[styles.dayBadge, day.isRestDay && styles.dayBadgeRest]}>
        <Text style={[styles.dayBadgeText, day.isRestDay && styles.dayBadgeTextRest]}>
          {day.dayName.slice(0, 3).toUpperCase()}
        </Text>
      </View>
      <View style={styles.dayInfo}>
        <Text style={styles.dayName}>{day.dayName}</Text>
        <Text style={styles.dayMuscle}>
          {day.isRestDay ? 'Descanso' : day.muscleGroup || 'Sin grupo muscular'}
        </Text>
      </View>
      {!day.isRestDay && (
        <Text style={styles.exerciseCount}>{count} {count === 1 ? 'ejercicio' : 'ejercicios'}</Text>
      )}
    </View>
  )
}

export default function ClientDetail() {
  const insets = useSafeAreaInsets()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: client, isLoading: loadingClient } = useClient(id)
  const { data: week, isLoading: loadingWeek, isError: weekError, refetch } = useWorkoutWeek(id)

  const isLoading = loadingClient || loadingWeek

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Text style={styles.backText}>‹ Volver</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 60 }} size="large" />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} tintColor={COLORS.primary} />}
        >
          {/* Client info */}
          <View style={styles.clientHeader}>
            <View style={styles.clientAvatar}>
              <Text style={styles.clientAvatarText}>
                {client?.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) ?? '?'}
              </Text>
            </View>
            <Text style={styles.clientName}>{client?.name ?? id}</Text>
            {client?.email ? <Text style={styles.clientEmail}>{client.email}</Text> : null}
            {client?.phone ? <Text style={styles.clientPhone}>{client.phone}</Text> : null}
          </View>

          {/* Active week */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Semana activa</Text>
              {week && (
                <View style={[styles.statusBadge, week.status === 'active' && styles.statusBadgeActive]}>
                  <Text style={styles.statusText}>{week.status}</Text>
                </View>
              )}
            </View>

            {weekError || !week ? (
              <View style={styles.emptyWeek}>
                <Text style={styles.emptyWeekText}>No hay semana asignada</Text>
              </View>
            ) : (
              <>
                <Text style={styles.weekDates}>
                  {week.startDate} — {week.endDate}
                </Text>
                <View style={styles.dayList}>
                  {week.days
                    .sort((a, b) => a.dayNumber - b.dayNumber)
                    .map(day => <DayRow key={day.id} day={day} />)}
                </View>
                {week.notes ? (
                  <View style={styles.notesBox}>
                    <Text style={styles.notesLabel}>Notas</Text>
                    <Text style={styles.notesText}>{week.notes}</Text>
                  </View>
                ) : null}
              </>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: { flexDirection: 'row', alignItems: 'center' },
  backText: { fontSize: 17, color: COLORS.primary, fontWeight: '600' },
  clientHeader: {
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  clientAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  clientAvatarText: { color: '#fff', fontSize: 28, fontWeight: '700' },
  clientName: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  clientEmail: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  clientPhone: { fontSize: 14, color: COLORS.textSecondary, marginTop: 2 },
  section: { padding: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: COLORS.border,
  },
  statusBadgeActive: { backgroundColor: '#D1FAE5' },
  statusText: { fontSize: 12, fontWeight: '600', color: COLORS.text, textTransform: 'capitalize' },
  weekDates: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 16 },
  dayList: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  dayBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBadgeRest: { backgroundColor: COLORS.background },
  dayBadgeText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  dayBadgeTextRest: { color: COLORS.textSecondary },
  dayInfo: { flex: 1, marginLeft: 12 },
  dayName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  dayMuscle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  exerciseCount: { fontSize: 12, color: COLORS.textSecondary },
  emptyWeek: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
  },
  emptyWeekText: { color: COLORS.textSecondary, fontSize: 15 },
  notesBox: {
    marginTop: 16,
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.warning,
  },
  notesLabel: { fontSize: 11, fontWeight: '700', color: COLORS.warning, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  notesText: { fontSize: 14, color: COLORS.text, lineHeight: 20 },
})
