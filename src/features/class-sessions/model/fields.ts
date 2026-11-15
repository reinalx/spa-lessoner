export function toFields(title: string, note: string) {
  return { title: title.trim() || null, note: note.trim() || null }
}
