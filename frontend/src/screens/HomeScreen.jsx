
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'

function HomeScreen({
  workspaces,
  onSelectWorkspace,
  onCreateWorkspace,
  onDeleteWorkspace,
  onLogout,
  message,
  loading,
}) {
  const [notifications, setNotifications] = useState([])
  const [notificationsLoading, setNotificationsLoading] = useState(true)
  const [notificationMessage, setNotificationMessage] = useState('')
  const [respondingId, setRespondingId] = useState(null)

  async function loadNotifications() {
    try {
      const data = await apiRequest('/notifications')
      setNotifications(data.notifications || [])
    } catch (error) {
      setNotificationMessage(error.message)
    } finally {
      setNotificationsLoading(false)
    }
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  async function handleMarkAsRead(notificationId) {
    try {
      await apiRequest(`/notifications/${notificationId}/read`, {
        method: 'PATCH',
      })

      setNotifications((current) =>
        current.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      )
    } catch (error) {
      setNotificationMessage(error.message)
    }
  }

  async function handleInvitationResponse(notification, response) {
    const invitationId = notification.relatedInvitation?._id

    if (!invitationId) {
      setNotificationMessage('No se encontró la invitación asociada.')
      return
    }

    setRespondingId(notification._id)
    setNotificationMessage('')

    try {
      let data

      if (notification.relatedInvitation.type === 'email') {
        if (response !== 'accepted') {
          return
        }

        data = await apiRequest('/workspaces/invitations/accept-email', {
          method: 'POST',
          body: JSON.stringify({ invitationId }),
        })
      } else {
        data = await apiRequest(
          `/workspaces/invitations/${invitationId}`,
          {
            method: 'PATCH',
            body: JSON.stringify({ response }),
          }
        )
      }

      setNotificationMessage(data.message || 'Respuesta registrada.')

      await loadNotifications()
    } catch (error) {
      setNotificationMessage(error.message)
    } finally {
      setRespondingId(null)
    }
  }

  function handleDeleteWorkspace(workspace) {
    if (workspace.role !== 'owner') return

    const confirmed = window.confirm(
      `¿Estás segura de que querés eliminar el workspace "${workspace.name}"?\n\n` +
      'Esta acción es permanente. También se eliminarán todos sus canales, mensajes, integrantes e invitaciones.\n\n' +
      'No se puede deshacer.'
    )

    if (confirmed) {
      onDeleteWorkspace(workspace._id)
    }
  }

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
          <p className="home-loading">Procesando...</p>
        ) : workspaces.length === 0 ? (
          <div className="empty-workspaces">
            <h3>Todavía no tenés workspaces</h3>
            <p>Creá uno para comenzar a organizar tus conversaciones.</p>
          </div>
        ) : (
          <div className="workspace-grid">
            {workspaces.map((workspace) => (
              <article className="workspace-card" key={workspace._id}>
                <button
                  type="button"
                  className="workspace-card-select"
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

                {workspace.role === 'owner' && (
                  <button
                    type="button"
                    className="workspace-delete-button"
                    onClick={() => handleDeleteWorkspace(workspace)}
                    disabled={loading}
                    title="Eliminar workspace"
                  >
                    Eliminar
                  </button>
                )}
              </article>
            ))}
          </div>
        )}

        <section className="notifications-section">
          <div className="home-notifications-card">
            <div className="home-notifications-heading">
              <h2>Notificaciones</h2>
              <p>Invitaciones y novedades de tu cuenta.</p>
            </div>

            {notificationMessage && (
              <p className="home-message" role="alert">
                {notificationMessage}
              </p>
            )}

            {notificationsLoading ? (
              <p>Cargando notificaciones...</p>
            ) : notifications.filter(
                (notification) => !notification.isCompleted
              ).length === 0 ? (
              <p>No tenés notificaciones por el momento.</p>
            ) : (
              <div className="notifications-list">
                {notifications
                  .filter((notification) => !notification.isCompleted)
                  .map((notification) => {
                    const invitation = notification.relatedInvitation

                    const isPendingInternalInvitation =
                      notification.type === 'invitation' &&
                      invitation?.type === 'internal' &&
                      invitation?.status === 'pending'

                    const isPendingEmailInvitation =
                      notification.type === 'invitation' &&
                      invitation?.type === 'email' &&
                      invitation?.status === 'pending'

                    const isPendingInvitation =
                      isPendingInternalInvitation || isPendingEmailInvitation

                    return (
                      <article
                        className="home-notification-item"
                        key={notification._id}
                      >
                        <div>
                          <h3>{notification.title}</h3>
                          <p>{notification.message}</p>

                          {!notification.isRead && (
                            <span>Sin leer</span>
                          )}
                        </div>

                        <div className="notification-actions">
                          {isPendingInvitation && (
                            <>
                              <button
                                type="button"
                                disabled={respondingId === notification._id}
                                onClick={() =>
                                  handleInvitationResponse(
                                    notification,
                                    'accepted'
                                  )
                                }
                              >
                                {respondingId === notification._id
                                  ? 'Procesando...'
                                  : 'Aceptar'}
                              </button>

                              {isPendingInternalInvitation && (
                                <button
                                  type="button"
                                  disabled={respondingId === notification._id}
                                  onClick={() =>
                                    handleInvitationResponse(
                                      notification,
                                      'rejected'
                                    )
                                  }
                                >
                                  Rechazar
                                </button>
                              )}
                            </>
                          )}

                          {!notification.isRead && (
                            <button
                              type="button"
                              onClick={() =>
                                handleMarkAsRead(notification._id)
                              }
                            >
                              Marcar como leída
                            </button>
                          )}
                        </div>
                      </article>
                    )
                  })}
              </div>
            )}
          </div>
        </section>
      </section>
    </main>
  )
}

export default HomeScreen
