
import { useState } from 'react'

function LoginScreen({
  onSubmit,
  onRegister,
  onForgotPassword,
  onResendVerification,
  message,
  loading
}) {
  const [showResend, setShowResend] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  return (
    <main className="auth-layout">
      <section className="auth-brand">
        <div className="brand-content">
          <h1>Slack</h1>
          <h2>
            Tu equipo, tu
            <br />
            espacio de trabajo.
          </h2>
          <p>
            Iniciá sesión para volver a tus conversaciones,
            canales y mensajes.
          </p>
        </div>
        <div className="brand-decoration" />
      </section>

      <section className="auth-main">
        <div className="auth-card">
          <header className="auth-header">
            <h2>Iniciá sesión en Slack</h2>
            <p>Ingresá con tu email y contraseña para continuar.</p>
          </header>

          {showResend ? (
            <>
              <form onSubmit={onResendVerification}>
                <div className="form-group">
                  <label htmlFor="resendEmail">Email</label>
                  <input
                    id="resendEmail"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    disabled={loading}
                  />
                </div>

                <button
                  className="submit-button"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? 'Procesando...' : 'Generar nueva notificación'}
                </button>

                {message && (
                  <p className="form-message" role="alert">
                    {message}
                  </p>
                )}
              </form>

              <footer className="auth-footer">
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setShowResend(false)}
                  disabled={loading}
                >
                  Volver al inicio de sesión
                </button>
              </footer>
            </>
          ) : (
            <>
              <form onSubmit={onSubmit}>
                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password">Contraseña</label>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    disabled={loading}
                  />

                  <button
                    type="button"
                    className="text-button"
                    onClick={() => setShowPassword((current) => !current)}
                    disabled={loading}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  </button>
                </div>

                <div className="form-extra">
                  <button
                    type="button"
                    className="text-button"
                    onClick={onForgotPassword}
                    disabled={loading}
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>

                <button
                  className="submit-button"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? 'Conectando...' : 'Iniciar sesión'}
                </button>

                {message && (
                  <p className="form-message" role="alert">
                    {message}
                  </p>
                )}
              </form>

              <div className="auth-footer">
                ¿No verificaste tu cuenta?{' '}
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setShowResend(true)}
                  disabled={loading}
                >
                  Generar notificación de verificación
                </button>
              </div>

              <footer className="auth-footer">
                ¿No tenés cuenta?{' '}
                <button
                  type="button"
                  className="text-button"
                  onClick={onRegister}
                  disabled={loading}
                >
                  Registrate
                </button>
              </footer>
            </>
          )}
        </div>
      </section>
    </main>
  )
}

export default LoginScreen




