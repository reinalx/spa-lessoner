export interface TagColor {
  background: string
  foreground: string
}

/** Background/text pairs for user tags (contrast AA), assigned in order to new tags. */
export const TAG_COLORS: readonly TagColor[] = [
  { background: '#e0e7ff', foreground: '#3730a3' },
  { background: '#dcfce7', foreground: '#166534' },
  { background: '#ffedd5', foreground: '#9a3412' },
  { background: '#fce7f3', foreground: '#9d174d' },
  { background: '#e0f2fe', foreground: '#075985' },
  { background: '#f3e8ff', foreground: '#6b21a8' },
  { background: '#fef9c3', foreground: '#854d0e' },
  { background: '#ccfbf1', foreground: '#115e59' },
]
