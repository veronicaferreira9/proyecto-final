
function ResetPasswordScreen({ onSubmit, message, loading }) {
  return (
    <main className="auth-layout">
      <section className="auth-brand">
        <div className="brand-content">
          <h1>Slack</h1>
          <h2>
            Una nueva
            <br />
            contraseña.
          </h2>
          <p>
            Elegí una contraseña nueva para volver a acceder
            a tu espacio de trabajo.
          </p>
        </div>
        <div className="brand-decoration" />
      </section>

      <section className="auth-main">
        <div className="auth-card">
          <header className="auth-header">
            <h2>Restablecer contraseña</h2>
            <p>Ingresá y confirmá tu nueva contraseña.</p>
          </header>

          <form onSubmit={onSubmit}>
            <div className="form-group">
              <label htmlFor="password">Nueva contraseña</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">
                Confirmar nueva contraseña
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                disabled={loading}
              />
            </div>

            <button
              className="submit-button"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Guardando...' : 'Cambiar contraseña'}
            </button>

            {message && (
              <p className="form-message" role="alert">
                {message}
              </p>
            )}
          </form>
        </div>
      </section>
    </main>
  )
}

export default ResetPasswordScreen
