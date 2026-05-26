export function parseBoolean(value: unknown): boolean {
  if (typeof value === 'boolean') return value
  if (typeof value === 'string') return value.toLowerCase() === 'true' || value === '1'
  if (typeof value === 'number') return value === 1
  return false
}

export function parseNumber(value: unknown): number {
  const n = Number(value)
  return isNaN(n) ? 0 : n
}

export function parseStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String)
  if (typeof value === 'string') {
    try { return JSON.parse(value) } catch { return value.split(',').map((s) => s.trim()) }
  }
  return []
}

export function rowToObject<T>(headers: string[], row: unknown[]): T {
  const obj: Record<string, unknown> = {}
  headers.forEach((h, i) => { obj[h] = row[i] })
  return obj as T
}
