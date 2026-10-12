/** Joins the class names that are set: `cx(styles.a, isOn && styles.b)`. */
export function cx(...classNames: (string | false | null | undefined)[]): string {
  return classNames.filter(Boolean).join(' ')
}
