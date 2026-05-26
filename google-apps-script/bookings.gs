function bookingsList(data) {
  const bookings = sheetToObjects(getSheet('reservas'))
  let filtered = bookings
  if (data && data.clientId) filtered = filtered.filter(b => b.client_id === data.clientId)
  if (data && data.trainerId) filtered = filtered.filter(b => b.trainer_id === data.trainerId)
  const result = filtered.map(b => ({
    id: b.id, clientId: b.client_id, trainerId: b.trainer_id, date: b.date,
    time: b.time, duration: Number(b.duration), type: b.type, status: b.status, notes: b.notes
  }))
  return jsonResponse({ success: true, data: result })
}

function bookingsCreate(data) {
  const sheet = getSheet('reservas')
  const id = generateId('BK')
  sheet.appendRow([id, data.clientId, data.trainerId, data.date, data.time, data.duration, data.type, data.status || 'pending', data.notes || ''])
  return jsonResponse({ success: true, data: { id } })
}

function bookingsUpdate(data) {
  const sheet = getSheet('reservas')
  const rows = sheet.getDataRange().getValues()
  const headers = rows[0]
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === data.id) {
      if (data.status) sheet.getRange(i + 1, headers.indexOf('status') + 1).setValue(data.status)
      if (data.notes !== undefined) sheet.getRange(i + 1, headers.indexOf('notes') + 1).setValue(data.notes)
      return jsonResponse({ success: true, data: { id: data.id } })
    }
  }
  return jsonResponse({ success: false, error: 'Reserva no encontrada' })
}
