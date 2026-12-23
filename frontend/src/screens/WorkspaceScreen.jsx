
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'
import './WorkspaceScreen.css'

function WorkspaceScreen({ workspace, currentUser, onBack }) {
  const [channels, setChannels] = useState([])
  const [members, setMembers] = useState([])
  const [messages, setMessages] = useState([])
  const [selectedChannel, setSelectedChannel] = useState(null)
  const [newMessage, setNewMessage] = useState('')
  const [newChannel, setNewChannel] = useState('')
  const [showChannelForm, setShowChannelForm] = useState(false)
  const [showMembers, setShowMembers] = useState(false)
  const [editingMessage, setEditingMessage] = useState(null)
  const [editContent, setEditContent] = useState('')
  const [inviteEmail, setInviteEmail] = useState('')
  const [sendingInvitation, setSendingInvitation] = useState(false)
  const [invitationMessage, setInvitationMessage] = useState('')
  const [roleMessage, setRoleMessage] = useState('')
  const [updatingMemberId, setUpdatingMemberId] = useState(null)
  const [deletingChannelId, setDeletingChannelId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const workspaceId = workspace._id
  const role = workspace.role
  const canManageChannels = ['owner', 'admin'].includes(role)
  const isOwner = role === 'owner'
  const currentUserId = currentUser?.id || currentUser?._id

  async function loadChannels() {
    const data = await apiRequest(`/workspaces/${workspaceId}/channels`)
    const loadedChannels = data.channels || []
    setChannels(loadedChannels)

    if (loadedChannels.length > 0) {
      setSelectedChannel((current) =>
        loadedChannels.find((channel) => channel._id === current?._id) ||
        loadedChannels[0]
      )
    } else {
      setSelectedChannel(null)
      setMessages([])
    }
  }

  async function loadMembers() {
    const data = await apiRequest(`/workspaces/${workspaceId}/members`)
    setMembers(data.members || [])
  }

  async function loadMessages(channelId) {
    const data = await apiRequest(
      `/workspaces/${workspaceId}/channels/${channelId}/messages`
    )
    setMessages(data.messages || [])
  }

  useEffect(() => {
    async function loadWorkspaceData() {
      setLoading(true)
      setError('')

      try {
        await Promise.all([loadChannels(), loadMembers()])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadWorkspaceData()
  }, [workspaceId])

  useEffect(() => {
    if (!selectedChannel) {
      setMessages([])
      return
    }

    async function loadSelectedMessages() {
      try {
        setError('')
        await loadMessages(selectedChannel._id)
      } catch (err) {
        setError(err.message)
      }
    }

    loadSelectedMessages()
  }, [selectedChannel?._id])

  async function handleSendMessage(event) {
    event.preventDefault()
    const content = newMessage.trim()

    if (!content || !selectedChannel) return

    try {
      const data = await apiRequest(
        `/workspaces/${workspaceId}/channels/${selectedChannel._id}/messages`,
        {
          method: 'POST',
          body: JSON.stringify({ content }),
        }
      )

      setMessages((previous) => [...previous, data.data])
      setNewMessage('')
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleCreateChannel(event) {
    event.preventDefault()
    const name = newChannel.trim()

    if (!name) return

    try {
      await apiRequest(`/workspaces/${workspaceId}/channels`, {
        method: 'POST',
        body: JSON.stringify({ name }),
      })

      setNewChannel('')
      setShowChannelForm(false)
      await loadChannels()
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleInviteMember(event) {
    event.preventDefault()

    const email = inviteEmail.trim().toLowerCase()

    if (!email) return

    setSendingInvitation(true)
    setInvitationMessage('')
    setError('')

    try {
      const data = await apiRequest(
        `/workspaces/${workspaceId}/invitations/email`,
        {
          method: 'POST',
          body: JSON.stringify({ email }),
        }
      )

      setInviteEmail('')
      setInvitationMessage(
        data.message || 'La invitación se guardó correctamente.'
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setSendingInvitation(false)
    }
  }

  async function handleUpdateMemberRole(member) {
    if (!isOwner || member.role === 'owner') return

    const newRole = member.role === 'admin' ? 'member' : 'admin'

    const actionText =
      newRole === 'admin' ? 'convertirlo en Admin' : 'quitarle el rol Admin'

    if (!window.confirm(`¿Querés ${actionText}?`)) return

    setUpdatingMemberId(member.memberId)
    setRoleMessage('')
    setError('')

    try {
      await apiRequest(
        `/workspaces/${workspaceId}/members/${member.memberId}/role`,
        {
          method: 'PATCH',
          body: JSON.stringify({ role: newRole }),
        }
      )

      await loadMembers()

      setRoleMessage(
        newRole === 'admin'
          ? 'El integrante ahora es Admin.'
          : 'El integrante volvió a ser Member.'
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingMemberId(null)
    }
  }

  async function handleArchiveChannel(channelId) {
    if (!window.confirm('¿Querés archivar este canal?')) return

    try {
      await apiRequest(
        `/workspaces/${workspaceId}/channels/${channelId}/archive`,
        { method: 'PATCH' }
      )

      await loadChannels()
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDeleteChannel(channel) {
    if (!canManageChannels || deletingChannelId) return

    const confirmed = window.confirm(
      `¿Querés eliminar permanentemente el canal "#${channel.name}"?\n\nTambién se eliminarán todos los mensajes de este canal. Esta acción no se puede deshacer.`
    )

    if (!confirmed) return

    setDeletingChannelId(channel._id)
    setError('')

    try {
      await apiRequest(
        `/workspaces/${workspaceId}/channels/${channel._id}`,
        { method: 'DELETE' }
      )

      await loadChannels()
      setNewMessage('')
      setEditingMessage(null)
      setEditContent('')
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingChannelId(null)
    }
  }

  async function handleDeleteMessage(messageId) {
    if (!window.confirm('¿Querés eliminar este mensaje?')) return

    try {
      await apiRequest(
        `/workspaces/${workspaceId}/channels/${selectedChannel._id}/messages/${messageId}`,
        { method: 'DELETE' }
      )

      setMessages((previous) =>
        previous.filter((message) => message._id !== messageId)
      )
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleEditMessage(event, messageId) {
    event.preventDefault()
    const content = editContent.trim()

    if (!content) return

    try {
      const data = await apiRequest(
        `/workspaces/${workspaceId}/channels/${selectedChannel._id}/messages/${messageId}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ content }),
        }
      )

      setMessages((previous) =>
        previous.map((message) =>
          message._id === messageId ? data.data : message
        )
      )

      setEditingMessage(null)
      setEditContent('')
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleToggleMembers() {
    const willOpen = !showMembers
    setShowMembers(willOpen)
    setInvitationMessage('')
    setRoleMessage('')

    if (willOpen) {
      try {
        await loadMembers()
      } catch (err) {
        setError(err.message)
      }
    }
  }

  function formatDate(date) {
    return new Date(date).toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (loading) {
    return <main className="slack-loading">Cargando tu espacio de trabajo...</main>
  }

  return (
    <main className="slack-workspace">
      <header className="slack-topbar">
        <button className="slack-back-button" onClick={onBack}>
          ← Workspaces
        </button>
        <div className="slack-topbar-brand">slack</div>
        <div className="slack-topbar-workspace">{workspace.name}</div>
        <span className="slack-role">{role}</span>
      </header>

      <div className="slack-body">
        <aside className="slack-sidebar">
          <div className="slack-sidebar-heading">
            <h2>{workspace.name}</h2>
            <span>{role}</span>
          </div>

          <div className="slack-sidebar-section">
            <div className="slack-section-title">
              <span>Canales</span>
              {canManageChannels && (
                <button
                  title="Crear canal"
                  onClick={() => setShowChannelForm((value) => !value)}
                >
                  +
                </button>
              )}
            </div>

            {showChannelForm && (
              <form onSubmit={handleCreateChannel} className="slack-channel-form">
                <input
                  value={newChannel}
                  onChange={(event) => setNewChannel(event.target.value)}
                  placeholder="Nombre del canal"
                  autoFocus
                  required
                />
                <button type="submit">Crear</button>
              </form>
            )}

            <nav className="slack-channel-list">
              {channels.map((channel) => (
                <div
                  key={channel._id}
                  className={`slack-channel-row ${
                    selectedChannel?._id === channel._id ? 'selected' : ''
                  }`}
                >
                  <button
                    className="slack-channel-select"
                    onClick={() => setSelectedChannel(channel)}
                  >
                    <span>#</span> {channel.name}
                  </button>

                  {canManageChannels && (
                    <>
                      <button
                        className="slack-channel-archive"
                        title="Archivar canal"
                        onClick={() => handleArchiveChannel(channel._id)}
                        disabled={deletingChannelId === channel._id}
                      >
                        ⋯
                      </button>

                      <button
                        type="button"
                        className="slack-channel-delete"
                        title="Eliminar canal"
                        onClick={() => handleDeleteChannel(channel)}
                        disabled={deletingChannelId === channel._id}
                      >
                        {deletingChannelId === channel._id ? '...' : '×'}
                      </button>
                    </>
                  )}
                </div>
              ))}

              {channels.length === 0 && (
                <p className="slack-sidebar-empty">Todavía no hay canales.</p>
              )}
            </nav>
          </div>

          <div className="slack-sidebar-members">
            <button onClick={handleToggleMembers}>
              <span>Integrantes</span>
              <span>{members.filter((member) => member.status === 'active').length}</span>
            </button>
          </div>
        </aside>

        <section className="slack-chat">
          {selectedChannel ? (
            <>
              <header className="slack-chat-header">
                <div>
                  <h1># {selectedChannel.name}</h1>
                  <p>{selectedChannel.description || 'Conversación del canal'}</p>
                </div>
                <button onClick={handleToggleMembers}>
                  <span>♙</span> Integrantes
                </button>
              </header>

              <div className="slack-messages">
                {messages.length === 0 ? (
                  <div className="slack-empty-chat">
                    <div className="slack-empty-icon">#</div>
                    <h2>Este es el comienzo de #{selectedChannel.name}</h2>
                    <p>Enviá el primer mensaje para iniciar la conversación.</p>
                  </div>
                ) : (
                  messages.map((message) => {
                    const authorId =
                      message.author?._id || message.author?.id
                    const isAuthor =
                      authorId && currentUserId &&
                      authorId.toString() === currentUserId.toString()

                    const canDelete = isAuthor || canManageChannels
                    const canEdit = isAuthor || canManageChannels

                    return (
                      <article className="slack-message" key={message._id}>
                        <div className="slack-avatar">
                          {message.author?.avatar ? (
                            <img
                              src={message.author.avatar}
                              alt={message.author.name}
                            />
                          ) : (
                            (message.author?.name || '?')
                              .charAt(0)
                              .toUpperCase()
                          )}
                        </div>

                        <div className="slack-message-content">
                          <div className="slack-message-meta">
                            <strong>{message.author?.name || 'Usuario'}</strong>
                            <time>{formatDate(message.createdAt)}</time>
                          </div>

                          {editingMessage === message._id ? (
                            <form
                              onSubmit={(event) =>
                                handleEditMessage(event, message._id)
                              }
                              className="slack-edit-form"
                            >
                              <textarea
                                value={editContent}
                                onChange={(event) =>
                                  setEditContent(event.target.value)
                                }
                                autoFocus
                              />
                              <button type="submit">Guardar</button>
                              <button
                                type="button"
                                onClick={() => setEditingMessage(null)}
                              >
                                Cancelar
                              </button>
                            </form>
                          ) : (
                            <p>{message.content}</p>
                          )}

                          <div className="slack-message-actions">
                            {canEdit && editingMessage !== message._id && (
                              <button
                                onClick={() => {
                                  setEditingMessage(message._id)
                                  setEditContent(message.content)
                                }}
                              >
                                Editar
                              </button>
                            )}

                            {canDelete && (
                              <button
                                onClick={() => handleDeleteMessage(message._id)}
                              >
                                Eliminar
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    )
                  })
                )}
              </div>

              <form className="slack-composer" onSubmit={handleSendMessage}>
                <textarea
                  value={newMessage}
                  onChange={(event) => setNewMessage(event.target.value)}
                  placeholder={`Enviar un mensaje a #${selectedChannel.name}`}
                  rows={2}
                />
                <div className="slack-composer-footer">
                  <span>Enter para enviar</span>
                  <button type="submit" disabled={!newMessage.trim()}>
                    Enviar
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="slack-empty-chat">
              <h2>Tu workspace está listo para empezar</h2>
              <p>Creá un canal para comenzar a conversar.</p>
            </div>
          )}

          {error && <div className="slack-error">{error}</div>}
        </section>

        {showMembers && (
          <aside className="slack-members-panel">
            <header>
              <h2>Integrantes</h2>
              <button onClick={() => setShowMembers(false)}>×</button>
            </header>

            {canManageChannels && (
              <form
                className="slack-invitation-form"
                onSubmit={handleInviteMember}
              >
                <label htmlFor="invite-email">Invitar por correo</label>
                <input
                  id="invite-email"
                  type="email"
                  value={inviteEmail}
                  onChange={(event) => setInviteEmail(event.target.value)}
                  placeholder="correo@ejemplo.com"
                  required
                />
                <button type="submit" disabled={sendingInvitation || !inviteEmail.trim()}>
                  {sendingInvitation ? 'Procesando...' : 'Crear invitación'}
                </button>
              </form>
            )}

            {invitationMessage && (
              <p className="slack-invitation-success">{invitationMessage}</p>
            )}

            {roleMessage && (
              <p className="slack-invitation-success">{roleMessage}</p>
            )}

            <div className="slack-members-list">
              {members
                .filter((member) => member.status === 'active')
                .map((member) => (
                  <div className="slack-member" key={member.memberId}>
                    <div className="slack-avatar">
                      {member.user?.avatar ? (
                        <img src={member.user.avatar} alt={member.user.name} />
                      ) : (
                        (member.user?.name || '?').charAt(0).toUpperCase()
                      )}
                    </div>

                    <div className="slack-member-info">
                      <strong>{member.user?.name || 'Usuario'}</strong>
                      <span>{member.role}</span>

                      {isOwner && member.role !== 'owner' && (
                        <button
                          type="button"
                          className="slack-member-role-button"
                          disabled={updatingMemberId === member.memberId}
                          onClick={() => handleUpdateMemberRole(member)}
                        >
                          {updatingMemberId === member.memberId
                            ? 'Actualizando...'
                            : member.role === 'admin'
                              ? 'Quitar admin'
                              : 'Hacer admin'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}

              {members.filter((member) => member.status === 'active').length === 0 && (
                <p className="slack-sidebar-empty">Todavía no hay integrantes.</p>
              )}
            </div>
          </aside>
        )}
      </div>
    </main>
  )
}

export default WorkspaceScreen
