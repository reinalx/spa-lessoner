export interface TagColor {
  background: string
  foreground: string
}

export const TAG_COLORS = {
  indigo: { background: '#e0e7ff', foreground: '#3730a3' },
  green: { background: '#dcfce7', foreground: '#166534' },
  orange: { background: '#ffedd5', foreground: '#9a3412' },
  pink: { background: '#fce7f3', foreground: '#9d174d' },
  sky: { background: '#e0f2fe', foreground: '#075985' },
  purple: { background: '#f3e8ff', foreground: '#6b21a8' },
  yellow: { background: '#fef9c3', foreground: '#854d0e' },
  teal: { background: '#ccfbf1', foreground: '#115e59' },
  lime: { background: '#ecfccb', foreground: '#3f6212' },
  cyan: { background: '#cffafe', foreground: '#155e75' },
  red: { background: '#fee2e2', foreground: '#991b1b' },
  slate: { background: '#e2e8f0', foreground: '#334155' },
} as const satisfies Record<string, TagColor>
