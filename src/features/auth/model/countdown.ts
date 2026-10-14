export function formatCountdown(seconds: number): string {
  const whole = Math.max(0, Math.ceil(seconds))
  const minutes = Math.floor(whole / 60)
  const rest = (whole % 60).toString().padStart(2, '0')
  return `${minutes.toString()}:${rest}`
}

export function lockMinutes(seconds: number): number {
  return Math.ceil(seconds / 60)
}

export function formatMinutes(minutes: number): string {
  return `${minutes.toString()} ${minutes === 1 ? 'minuto' : 'minutos'}`
}
