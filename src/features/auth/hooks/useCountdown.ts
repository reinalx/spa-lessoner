import { useEffect, useState } from 'react'

interface Countdown {
  secondsLeft: number
  start: (seconds: number) => void
}

export function useCountdown(): Countdown {
  const [deadline, setDeadline] = useState<number | null>(null)
  const [now, setNow] = useState(0)

  useEffect(() => {
    if (deadline === null) return
    const timer = setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= deadline) clearInterval(timer)
    }, 1000)
    return () => {
      clearInterval(timer)
    }
  }, [deadline])

  const start = (seconds: number) => {
    const current = Date.now()
    setNow(current)
    setDeadline(current + seconds * 1000)
  }

  const secondsLeft = deadline === null ? 0 : Math.max(0, Math.ceil((deadline - now) / 1000))
  return { secondsLeft, start }
}
