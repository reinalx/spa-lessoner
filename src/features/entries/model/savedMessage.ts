import type { Entry } from '../api/entriesApi'

export function savedMessage(entry: Entry): string {
  return entry.classSessionId
    ? 'Guardada en la clase. Ya puedes apuntar la siguiente.'
    : 'Guardada. Ya puedes apuntar la siguiente.'
}
