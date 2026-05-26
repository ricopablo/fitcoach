function clientsList(token) {
  const session = validateToken(token)
  const callerUser = sheetToObjects(getSheet('usuarios')).find(u => u.id === session.user_id)
  if (callerUser.role !== 'trainer') {
    return jsonResponse({ success: false, error: 'Acceso denegado' })
  }
  const clients = sheetToObjects(getSheet('usuarios'))
    .filter(u => u.role === 'client' && u.trainer_id === callerUser.id && u.is_active)
    .map(u => ({ id: u.id, name: u.name, email: u.email, phone: u.phone, createdAt: u.created_at }))
  return jsonResponse({ success: true, data: clients })
}

function clientsGet(clientId) {
  const users = sheetToObjects(getSheet('usuarios'))
  const user = users.find(u => u.id === clientId)
  if (!user) return jsonResponse({ success: false, error: 'Cliente no encontrado' })
  return jsonResponse({ success: true, data: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, isActive: user.is_active, createdAt: user.created_at } })
}

function clientsCreate(data) {
  const sheet = getSheet('usuarios')
  const id = generateId('USR')
  const passwordHash = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    data.password + SECRET_KEY
  ).map(b => (b < 0 ? b + 256 : b).toString(16).padStart(2, '0')).join('')

  sheet.appendRow([id, data.name, data.email, passwordHash, 'client', data.phone || '', data.trainerId || '', true, new Date().toISOString()])
  return jsonResponse({ success: true, data: { id, name: data.name, email: data.email, role: 'client' } })
}

function clientsUpdate(data) {
  const sheet = getSheet('usuarios')
  const rows = sheet.getDataRange().getValues()
  const headers = rows[0]
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][headers.indexOf('id')] === data.id) {
      if (data.name)  sheet.getRange(i + 1, headers.indexOf('name') + 1).setValue(data.name)
      if (data.phone) sheet.getRange(i + 1, headers.indexOf('phone') + 1).setValue(data.phone)
      if (data.isActive !== undefined) sheet.getRange(i + 1, headers.indexOf('is_active') + 1).setValue(data.isActive)
      return jsonResponse({ success: true, data: { id: data.id } })
    }
  }
  return jsonResponse({ success: false, error: 'Usuario no encontrado' })
}
