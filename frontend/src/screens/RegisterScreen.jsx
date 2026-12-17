
import { useState } from 'react'

function RegisterScreen({ onSubmit, onLogin, message, loading }) {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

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
            Creá tu cuenta y empezá a organizar conversaciones,
            compartir archivos y mantener a todos en sintonía.
          </p>
        </div>
        <div className="brand-decoration" />
      </section>

      <section className="auth-main">
        <div className="auth-card">
          <header className="auth-header">
            <h2>Registrate en Slack</h2>
            <p>Completá tus datos para crear tu cuenta.</p>
          </header>

          <form onSubmit={onSubmit}>
            <div className="form-group">
              <label htmlFor="name">Nombre</label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                disabled={loading}
              />
            </div>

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
                autoComplete="new-password"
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

            <div className="form-group">
              <label htmlFor="confirmPassword">
                Confirmar contraseña
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                disabled={loading}
              />

              <button
                type="button"
                className="text-button"
                onClick={() => setShowConfirmPassword((current) => !current)}
                disabled={loading}
                aria-label={showConfirmPassword ? 'Ocultar confirmación' : 'Mostrar confirmación'}
                aria-pressed={showConfirmPassword}
              >
                {showConfirmPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              </button>
            </div>

            <button
              className="submit-button"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Procesando...' : 'Registrarse'}
            </button>

            {message && (
              <p className="form-message" role="alert">
                {message}
              </p>
            )}
          </form>

          <footer className="auth-footer">
            ¿Ya tenés cuenta?{' '}
            <button
              type="button"
              className="text-button"
              onClick={onLogin}
              disabled={loading}
            >
              Iniciá sesión
            </button>
          </footer>
        </div>
      </section>
    </main>
  )
}

export default RegisterScreen

