const COLORS = ['#166534', '#1D4ED8', '#FFFFFF', '#16181D', '#FFE066']
const PIECES = 40
const SEGMENTS = 20

export const CONFETTI_END_MS = 2300

// The pseudo random of the artboard H152-BarraConfeti, so every celebration looks like the approved one.
function chance(piece: number, seed: number): number {
  const value = Math.sin(piece * 12.9898 + seed * 78.233) * 43758.5453
  return value - Math.floor(value)
}

export const confetti = Array.from({ length: PIECES }, (_, i) => {
  const segment = i % SEGMENTS
  return {
    left: `${(segment * 5).toString()}%`,
    x: `${Math.round((segment - 9.5) * 1.5 + (chance(i, 1) - 0.5) * 40).toString()}px`,
    rise: `${(-Math.round(110 + chance(i, 2) * 170)).toString()}px`,
    fall: `${Math.round(120 + chance(i, 3) * 220).toString()}px`,
    spin: `${Math.round((chance(i, 4) - 0.5) * 900).toString()}deg`,
    width: i < SEGMENTS ? 13 : 8,
    color: COLORS[(i * 3 + Math.floor(i / SEGMENTS)) % COLORS.length],
    delay: `${Math.round(640 + chance(i, 5) * 120).toString()}ms`,
  }
})
