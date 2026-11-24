import { useRef, type PointerEvent } from 'react'

const CLOSE_DISTANCE = 96
const CLOSE_SPEED = 0.5
const RETURN_MS = 200
const SWIPE_AREA = '[data-swipe-area]'
const OWN_ACTIONS = 'button, a, input, textarea, select'

interface Gesture {
  startY: number
  startAt: number
  offset: number
}

export function useSwipeToClose(onClose: () => void) {
  const ref = useRef<HTMLElement>(null)
  const gesture = useRef<Gesture | null>(null)

  const move = (offset: number, animated: boolean) => {
    const element = ref.current
    if (!element) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    element.style.transition = animated && !reduced ? `transform ${RETURN_MS.toString()}ms` : 'none'
    element.style.transform = offset > 0 ? `translateY(${offset.toString()}px)` : ''
  }

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    const target = event.target as Element
    if (!target.closest(SWIPE_AREA) || target.closest(OWN_ACTIONS)) return
    gesture.current = { startY: event.clientY, startAt: event.timeStamp, offset: 0 }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!gesture.current) return
    gesture.current.offset = Math.max(0, event.clientY - gesture.current.startY)
    move(gesture.current.offset, false)
  }

  const finish = (event: PointerEvent<HTMLElement>) => {
    const current = gesture.current
    gesture.current = null
    if (!current) return
    const height = ref.current?.offsetHeight ?? 0
    const elapsed = Math.max(event.timeStamp - current.startAt, 1)
    const fastEnough = current.offset / elapsed > CLOSE_SPEED
    const farEnough = current.offset > Math.min(CLOSE_DISTANCE, height / 4)
    move(0, true)
    if (current.offset > 0 && (farEnough || fastEnough)) onClose()
  }

  return {
    ref,
    handlers: { onPointerDown, onPointerMove, onPointerUp: finish, onPointerCancel: finish },
  }
}
