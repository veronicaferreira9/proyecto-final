
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'

function NotificationActionScreen({
  token,
  onVerify,
  onResetPassword,
  onBack,
  loading
}) {
  const [notification, setNotification] = useState(null)
  const [error, setError] = useState('')
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function loadNotification() {
      try {
        const data = await apiRequest(
          `/notifications/action/${encodeURIComponent(token)}`
        )

        if (!cancelled) {
          setNotification(data.notification)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message)
        }
      } finally {
        if (!cancelled) {
          setFetching(false)
        }
      }
    }

    loadNotification()

    return () => {
      cancelled = true
    }
  }, [token])

  if (fetching) {
    return (
      <main className="notification-layout">
        <section className="notification-card">
          <div className="notification-icon">✉</div>
          <h2>Notificaciones</h2>
          <p>Cargando notificación...</p>
        </section>
      </main>
    )
  }

  if (error || !notification) {
    return (
      <main className="notification-layout">
        <section className="notification-card">
          <div className="notification-icon notification-icon-error">!</div>
          <h2>Notificación no disponible</h2>
          <p className="notification-description" role="alert">
            {error || 'No se encontró la notificación.'}
          </p>

          <button
            className="notification-secondary-button"
            type="button"
            onClick={onBack}
          >
            Volver al inicio de sesión
          </button>
        </section>
      </main>
    )
  }

  const isVerification = notification.type === 'email_verification'
  const isPasswordReset = notification.type === 'password_reset'

  return (
    <main className="notification-layout">
      <section className="notification-card">
        <div className="notification-icon">
          {isVerification ? '✉' : isPasswordReset ? '↻' : '♧'}
        </div>

        <span className="notification-eyebrow">
          NOTIFICACIÓN
        </span>

        <h2>{notification.title}</h2>

        <p className="notification-description">
          {notification.message}
        </p>

        {isVerification && (
          <button
            className="notification-primary-button"
            type="button"
            onClick={onVerify}
            disabled={loading}
          >
            {loading ? 'Verificando...' : 'Verificar mi cuenta'}
          </button>
        )}

        {isPasswordReset && (
          <button
            className="notification-primary-button"
            type="button"
            onClick={onResetPassword}
            disabled={loading}
          >
            Continuar con la recuperación
          </button>
        )}

        {!isVerification && !isPasswordReset && (
          <p className="notification-description">
            Esta notificación no tiene una acción disponible.
          </p>
        )}

        <button
          className="notification-secondary-button"
          type="button"
          onClick={onBack}
          disabled={loading}
        >
          Volver al inicio de sesión
        </button>
      </section>
    </main>
  )
}

export default NotificationActionScreen

