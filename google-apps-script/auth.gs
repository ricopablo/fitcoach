function authLogin(data) {
  const { email, password } = data
  const sheet = getSheet('usuarios')
  const users = sheetToObjects(sheet)
  const user = users.find(u => u.email === email && u.is_active)

  if (!user) return jsonResponse({ success: false, error: 'Usuario no encontrado' })

  const passwordHash = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    password + SECRET_KEY
  ).map(b => (b < 0 ? b + 256 : b).toString(16).padStart(2, '0')).join('')

  if (user.password_hash !== passwordHash) {
    return jsonResponse({ success: false, error: 'Contraseña incorrecta' })
  }

  const token = Utilities.getUuid()
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()

  const sessionSheet = getSheet('sesiones')
  sessionSheet.appendRow([token, user.id, expiresAt, new Date().toISOString()])

  return jsonResponse({
    success: true,
    data: {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        trainerId: user.trainer_id
      }
    }
  })
}

function validateToken(token) {
  if (!token) return null
  const sessions = sheetToObjects(getSheet('sesiones'))
  const session = sessions.find(s => s.token === token)
  if (!session) return null
  if (new Date(session.expires_at) < new Date()) return null
  return session
}

function authMe(token) {
  const session = validateToken(token)
  if (!session) return jsonResponse({ success: false, error: 'No autenticado' })
  const users = sheetToObjects(getSheet('usuarios'))
  const user = users.find(u => u.id === session.user_id)
  if (!user) return jsonResponse({ success: false, error: 'Usuario no encontrado' })
  return jsonResponse({ success: true, data: { id: user.id, name: user.name, email: user.email, role: user.role } })
}

function authLogout(token) {
  const sheet = getSheet('sesiones')
  const data = sheet.getDataRange().getValues()
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === token) { sheet.deleteRow(i + 1); break }
  }
  return jsonResponse({ success: true })
}
