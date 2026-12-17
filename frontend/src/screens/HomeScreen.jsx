function HomeScreen({
  workspaces,
  onSelectWorkspace,
  onCreateWorkspace,
  onLogout,
  message,
  loading,
}) {
  return (
    <main className="home-container">
      <header className="home-header">
        <div className="home-brand">
          <h1>Slack</h1>
          <span>Tu espacio de trabajo</span>
        </div>

        <button className="logout-button" onClick={onLogout}>
          Cerrar sesión
        </button>
      </header>

      <section className="home-content">
        <div className="home-title">
          <div>
            <h2>Workspaces</h2>
            <p>Seleccioná un espacio para continuar trabajando.</p>
          </div>

          <button
            className="create-workspace-button"
            onClick={onCreateWorkspace}
          >
            + Crear workspace
          </button>
        </div>

        {message && <p className="home-message">{message}</p>}

        {loading ? (
          <p className="home-loading">Cargando workspaces...</p>
        ) : workspaces.length === 0 ? (
          <div className="empty-workspaces">
            <h3> todavía no tenés workspaces</h3>
            <p>Creá uno para comenzar a organizar tus conversaciones.</p>
          </div>
        ) : (
          <div className="workspace-grid">
            {workspaces.map((workspace) => (
              <button
                className="workspace-card"
                key={workspace._id}
                onClick={() => onSelectWorkspace(workspace)}
              >
                <div className="workspace-avatar">
                  {workspace.name?.charAt(0).toUpperCase()}
                </div>

                <div className="workspace-card-info">
                  <h3>{workspace.name}</h3>
                  <p>{workspace.description || 'Sin descripción'}</p>
                  <span>{workspace.role}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default HomeScreen