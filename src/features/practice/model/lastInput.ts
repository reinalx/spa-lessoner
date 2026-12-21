// What is done with the keyboard is not animated, so the screen needs to know how the last action arrived.
let keyboard = false

window.addEventListener(
  'keydown',
  () => {
    keyboard = true
  },
  true,
)
window.addEventListener(
  'pointerdown',
  () => {
    keyboard = false
  },
  true,
)

export function usedKeyboard(): boolean {
  return keyboard
}
