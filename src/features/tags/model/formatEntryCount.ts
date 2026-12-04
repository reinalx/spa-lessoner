export function formatEntryCount(count: number): string {
  if (count === 0) return 'Sin entradas'
  return count === 1 ? '1 entrada' : `${String(count)} entradas`
}
