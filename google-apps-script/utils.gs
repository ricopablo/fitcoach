function resultsList(data) {
  const results = sheetToObjects(getSheet('resultados'))
  const filtered = results.filter(r => r.client_id === data.clientId)
  return jsonResponse({ success: true, data: filtered.map(r => ({
    id: r.id, clientId: r.client_id, date: r.date, metric: r.metric,
    metricLabel: r.metric_label, value: Number(r.value), unit: r.unit,
    notes: r.notes, measuredBy: r.measured_by
  }))})
}

function resultsCreate(data) {
  const sheet = getSheet('resultados')
  const id = generateId('RES')
  sheet.appendRow([id, data.clientId, data.date, data.metric, data.metricLabel, data.value, data.unit, data.notes || '', data.measuredBy])
  return jsonResponse({ success: true, data: { id } })
}
