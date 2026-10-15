export const ACTIVE_CLASS_SESSION_PATH = '/clases/en-curso'
export const CLASSES_PATH = '/clases'

export function classSessionPath(id: string): string {
  return `${CLASSES_PATH}/${id}`
}
