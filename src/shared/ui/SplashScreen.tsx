import { useEffect, useState } from 'react'
import { Button } from './Button'
import styles from './SplashScreen.module.css'
import { SPLASH_DELAY_MS, SPLASH_INDICATOR_MS } from './splash'

const WORDMARK = 'Lessoner'

interface SplashScreenProps {
  message?: string
  action?: { label: string; onClick: () => void }
}

export function SplashScreen({ message, action }: SplashScreenProps) {
  return (
    <div className={styles.screen} role="status" aria-label="Cargando Lessoner">
      <svg className={styles.icon} aria-hidden="true" width="96" height="96" viewBox="0 0 512 512">
        <rect width="512" height="512" rx="112" fill="#16181d" />
        <path d="M124 128h64v192h104v64H124z" fill="#fff" />
        <rect x="316" y="312" width="72" height="72" rx="14" fill="#ffe066" />
      </svg>
      <div className={styles.wordmark} aria-hidden="true">
        {Array.from(WORDMARK, (letter, index) => (
          <span
            key={index}
            className={styles.letter}
            style={{ animationDelay: `${(250 + index * 45).toString()}ms` }}
          >
            {letter}
          </span>
        ))}
        <span className={styles.marker}>.</span>
      </div>
      {message ? (
        <div className={styles.feedback}>
          <p className={styles.message}>{message}</p>
          {action && (
            <Button variant="secondary" onClick={action.onClick}>
              {action.label}
            </Button>
          )}
        </div>
      ) : (
        <DelayedSpinner />
      )}
    </div>
  )
}

function DelayedSpinner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(true)
    }, SPLASH_INDICATOR_MS - SPLASH_DELAY_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [])

  if (!visible) return null

  return (
    <svg
      className={styles.spinner}
      role="progressbar"
      aria-label="Comprobando tu sesión"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M21 12a9 9 0 1 1-6.2-8.56" />
    </svg>
  )
}
