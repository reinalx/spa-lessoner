export type Origin = 'fromApp' | 'fromSettings' | 'fromTests'

export function originState(origin: Origin): Record<string, boolean> {
  return { [origin]: true }
}

export function cameFrom(state: unknown, origin: Origin): boolean {
  return typeof state === 'object' && state !== null && origin in state
}
