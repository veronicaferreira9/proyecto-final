
function ForgotPasswordScreen({ onSubmit, onLogin, message, loading }) {
  return (
    <main className="auth-layout">
      <section className="auth-brand">
        <div className="brand-content">
          <h1>Slack</h1>
          <h2>
            Recuperá tu
            <br />
            acceso.
          </h2>
          <p>
            Recibirás una notificación dentro de la aplicación
            para que puedas crear una nueva contraseña.
          </p>
        </div>
        <div className="brand-decoration" />
      </section>

      <section className="auth-main">
        <div className="auth-card">
          <header className="auth-header">
            <h2>¿Olvidaste tu contraseña?</h2>
            <p>
              Ingresá el email asociado a tu cuenta.
            </p>
          </header>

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

            <button
              className="submit-button"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Procesando...' : 'Solicitar recuperación'}
            </button>

            {message && (
              <p className="form-message" role="alert">
                {message}
              </p>
            )}
          </form>

          <footer className="auth-footer">
            ¿Recordaste tu contraseña?{' '}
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

export default ForgotPasswordScreen

