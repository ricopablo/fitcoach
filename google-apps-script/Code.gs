const SPREADSHEET_ID = 'TU_SPREADSHEET_ID_AQUI'
const SECRET_KEY = 'TU_CLAVE_SECRETA_ALEATORIA'

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents)
    const { action, token, data } = body

    const PUBLIC_ROUTES = ['auth.login']
    if (!PUBLIC_ROUTES.includes(action)) {
      const session = validateToken(token)
      if (!session) {
        return jsonResponse({ success: false, error: 'Token inválido o expirado' })
      }
    }

    switch(action) {
      case 'auth.login':      return authLogin(data)
      case 'auth.logout':     return authLogout(token)
      case 'auth.me':         return authMe(token)

      case 'clients.list':    return clientsList(token)
      case 'clients.get':     return clientsGet(data.clientId)
      case 'clients.create':  return clientsCreate(data)
      case 'clients.update':  return clientsUpdate(data)

      case 'workouts.getWeek':        return workoutsGetWeek(data)
      case 'workouts.createWeek':     return workoutsCreateWeek(data)
      case 'workouts.updateWeek':     return workoutsUpdateWeek(data)
      case 'workouts.addExercise':    return workoutsAddExercise(data)
      case 'workouts.updateExercise': return workoutsUpdateExercise(data)
      case 'workouts.deleteExercise': return workoutsDeleteExercise(data)

      case 'logs.save':       return logsSave(data)
      case 'logs.getByWeek':  return logsGetByWeek(data)

      case 'bookings.list':   return bookingsList(data)
      case 'bookings.create': return bookingsCreate(data)
      case 'bookings.update': return bookingsUpdate(data)

      case 'results.list':    return resultsList(data)
      case 'results.create':  return resultsCreate(data)

      default:
        return jsonResponse({ success: false, error: 'Acción no reconocida: ' + action })
    }
  } catch(err) {
    return jsonResponse({ success: false, error: err.message })
  }
}

function doGet(e) {
  return jsonResponse({ success: true, message: 'FitCoach API activa', version: '1.0' })
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON)
}

function getSheet(name) {
  return SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(name)
}

function generateId(prefix) {
  return prefix + '_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5)
}

function sheetToObjects(sheet) {
  const data = sheet.getDataRange().getValues()
  if (data.length < 2) return []
  const headers = data[0]
  return data.slice(1).map(row => {
    const obj = {}
    headers.forEach((h, i) => { obj[h] = row[i] })
    return obj
  })
}
