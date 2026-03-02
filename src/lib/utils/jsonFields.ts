export function parseJsonField<T>(value: string): T {
  try {
    return JSON.parse(value) as T
  } catch {
    return [] as unknown as T
  }
}

export function serializeJsonField(value: unknown): string {
  return JSON.stringify(value)
}
