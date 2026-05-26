function logsSave(data) {
  const sheet = getSheet('logs')
  const id = data.id || generateId('LOG')
  const rows = sheet.getDataRange().getValues()

  // Actualiza si ya existe el registro
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === id) {
      sheet.getRange(i + 1, 1, 1, 10).setValues([[
        id, data.exerciseId, data.clientId, data.date, data.weightUsed,
        data.repsCompleted, data.setsCompleted, data.completed, data.clientNote || '', data.perceivedEffort || ''
      ]])
      return jsonResponse({ success: true, data: { id } })
    }
  }

  // Inserta si es nuevo
  const newId = generateId('LOG')
  sheet.appendRow([newId, data.exerciseId, data.clientId, data.date, data.weightUsed,
    data.repsCompleted, data.setsCompleted, data.completed, data.clientNote || '', data.perceivedEffort || ''])
  return jsonResponse({ success: true, data: { id: newId } })
}

function logsGetByWeek(data) {
  const { clientId, weekId } = data
  const exercises = sheetToObjects(getSheet('ejercicios'))
  const days = sheetToObjects(getSheet('dias')).filter(d => d.week_id === weekId)
  const dayIds = days.map(d => d.id)
  const exerciseIds = exercises.filter(ex => dayIds.includes(ex.day_id)).map(ex => ex.id)
  const logs = sheetToObjects(getSheet('logs'))
    .filter(l => l.client_id === clientId && exerciseIds.includes(l.exercise_id))
    .map(l => ({
      id: l.id, exerciseId: l.exercise_id, clientId: l.client_id, date: l.date,
      weightUsed: l.weight_used, repsCompleted: l.reps_completed, setsCompleted: Number(l.sets_completed),
      completed: l.completed === true || l.completed === 'true', clientNote: l.client_note,
      perceivedEffort: l.perceived_effort ? Number(l.perceived_effort) : undefined
    }))
  return jsonResponse({ success: true, data: logs })
}
