function workoutsGetWeek(data) {
  const { clientId, weekId } = data
  const weeks = sheetToObjects(getSheet('semanas'))
  let week = weekId
    ? weeks.find(w => w.id === weekId && w.client_id === clientId)
    : weeks.filter(w => w.client_id === clientId && w.status === 'active').sort((a, b) => b.week_number - a.week_number)[0]

  if (!week) return jsonResponse({ success: false, error: 'Semana no encontrada' })

  const days = sheetToObjects(getSheet('dias')).filter(d => d.week_id === week.id)
  const exercises = sheetToObjects(getSheet('ejercicios'))

  const daysWithExercises = days.map(d => ({
    id: d.id, weekId: d.week_id, dayNumber: d.day_number, dayName: d.day_name,
    muscleGroup: d.muscle_group, isRestDay: d.is_rest_day === true || d.is_rest_day === 'true',
    exercises: exercises.filter(ex => ex.day_id === d.id).sort((a, b) => a.order - b.order).map(ex => ({
      id: ex.id, dayId: ex.day_id, name: ex.name, sets: Number(ex.sets), reps: ex.reps,
      weight: ex.weight, restSeconds: Number(ex.rest_seconds), notes: ex.notes, order: Number(ex.order)
    }))
  }))

  return jsonResponse({ success: true, data: {
    id: week.id, clientId: week.client_id, weekNumber: Number(week.week_number),
    startDate: week.start_date, endDate: week.end_date, status: week.status, notes: week.notes,
    days: daysWithExercises
  }})
}

function workoutsCreateWeek(data) {
  const weekSheet = getSheet('semanas')
  const weekId = generateId('WK')
  weekSheet.appendRow([weekId, data.clientId, data.weekNumber, data.startDate, data.endDate, data.status || 'draft', data.notes || ''])

  const daySheet = getSheet('dias')
  const DAY_NAMES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
  for (let i = 1; i <= 7; i++) {
    const dayId = generateId('DAY')
    daySheet.appendRow([dayId, weekId, i, DAY_NAMES[i - 1], '', false])
  }

  return jsonResponse({ success: true, data: { id: weekId } })
}

function workoutsUpdateWeek(data) {
  const sheet = getSheet('semanas')
  const rows = sheet.getDataRange().getValues()
  const headers = rows[0]
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === data.id) {
      if (data.status) sheet.getRange(i + 1, headers.indexOf('status') + 1).setValue(data.status)
      if (data.notes !== undefined) sheet.getRange(i + 1, headers.indexOf('notes') + 1).setValue(data.notes)
      return jsonResponse({ success: true, data: { id: data.id } })
    }
  }
  return jsonResponse({ success: false, error: 'Semana no encontrada' })
}

function workoutsAddExercise(data) {
  const sheet = getSheet('ejercicios')
  const id = generateId('EX')
  sheet.appendRow([id, data.dayId, data.name, data.sets, data.reps, data.weight, data.restSeconds, data.notes || '', data.order || 0])
  return jsonResponse({ success: true, data: { id } })
}

function workoutsUpdateExercise(data) {
  const sheet = getSheet('ejercicios')
  const rows = sheet.getDataRange().getValues()
  const headers = rows[0]
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === data.id) {
      const fields = { name: data.name, sets: data.sets, reps: data.reps, weight: data.weight, rest_seconds: data.restSeconds, notes: data.notes, order: data.order }
      Object.entries(fields).forEach(([key, val]) => {
        if (val !== undefined) sheet.getRange(i + 1, headers.indexOf(key) + 1).setValue(val)
      })
      return jsonResponse({ success: true, data: { id: data.id } })
    }
  }
  return jsonResponse({ success: false, error: 'Ejercicio no encontrado' })
}

function workoutsDeleteExercise(data) {
  const sheet = getSheet('ejercicios')
  const rows = sheet.getDataRange().getValues()
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === data.exerciseId) { sheet.deleteRow(i + 1); break }
  }
  return jsonResponse({ success: true })
}
