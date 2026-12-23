
import { useEffect, useState } from 'react'
import './App.css'
import { apiRequest } from './services/api'

import LoginScreen from './screens/LoginScreen'
import RegisterScreen from './screens/RegisterScreen'
import ForgotPasswordScreen from './screens/ForgotPasswordScreen'
import ResetPasswordScreen from './screens/ResetPasswordScreen'
import NotificationActionScreen from './screens/NotificationActionScreen'
import HomeScreen from './screens/HomeScreen'
import WorkspaceScreen from './screens/WorkspaceScreen'

function App() {
  const [screen, setScreen] = useState(() =>
    localStorage.getItem('auth_token') ? 'restoring' : 'login'
  )

  const [currentUser, setCurrentUser] = useState(null)
  const [workspaces, setWorkspaces] = useState([])
  const [selectedWorkspace, setSelectedWorkspace] = useState(null)

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [resetToken, setResetToken] = useState(null)
  const [actionToken, setActionToken] = useState(null)

  const [showCreateWorkspace, setShowCreateWorkspace] = useState(false)
  const [workspaceName, setWorkspaceName] = useState('')
  const [workspaceDescription, setWorkspaceDescription] = useState('')

  // Detectar enlaces anteriores y recuperar la sesión.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)

    const verificationToken = params.get('verifyEmail')
    const passwordResetToken = params.get('resetPassword')

    if (verificationToken || passwordResetToken) {
      window.history.replaceState(
        {},
        document.title,
        window.location.pathname
      )
    }

    if (verificationToken) {
      setScreen('verifying')

      async function verifyEmail() {
        try {
          const data = await apiRequest(
            `/auth/verify-email/${encodeURIComponent(verificationToken)}`
          )

          setMessage(data.message || 'Correo verificado correctamente.')
          setScreen('login')
        } catch (error) {
          setMessage(error.message)
          setScreen('login')
        }
      }

      verifyEmail()
      return
    }

    if (passwordResetToken) {
      setResetToken(passwordResetToken)
      setScreen('resetPassword')
      return
    }

    const token = localStorage.getItem('auth_token')

    if (!token) {
      setScreen('login')
      return
    }

    async function restoreSession() {
      setLoading(true)

      try {
        const data = await apiRequest('/auth/profile')
        const workspaceData = await apiRequest('/workspaces')

        setCurrentUser(data.user)
        setWorkspaces(workspaceData.workspaces || [])
        setScreen('home')
      } catch (error) {
        localStorage.removeItem('auth_token')
        setCurrentUser(null)
        setWorkspaces([])
        setSelectedWorkspace(null)
        setMessage(error.message)
        setScreen('login')
      } finally {
        setLoading(false)
      }
    }

    restoreSession()
  }, [])

  async function loadWorkspaces() {
    const data = await apiRequest('/workspaces')
    const updatedWorkspaces = data.workspaces || []

    setWorkspaces(updatedWorkspaces)

    return updatedWorkspaces
  }

  async function handleLogin(event) {
    event.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const formData = new FormData(event.currentTarget)

      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: formData.get('email'),
          password: formData.get('password'),
        }),
      })

      localStorage.setItem('auth_token', data.token)
      setCurrentUser(data.user)

      await loadWorkspaces()

      setScreen('home')
    } catch (error) {
      localStorage.removeItem('auth_token')
      setCurrentUser(null)
      setWorkspaces([])
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleRegister(event) {
    event.preventDefault()
    setMessage('')

    const formData = new FormData(event.currentTarget)
    const password = formData.get('password')
    const confirmPassword = formData.get('confirmPassword')

    if (password !== confirmPassword) {
      setMessage('Las contraseñas no coinciden.')
      return
    }

    setLoading(true)

    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: formData.get('name'),
          email: formData.get('email'),
          password,
        }),
      })

      localStorage.removeItem('auth_token')
      setCurrentUser(null)
      setWorkspaces([])
      setSelectedWorkspace(null)

      if (!data.actionToken) {
        setMessage(data.message || 'No se pudo generar la notificación.')
        setScreen('login')
        return
      }

      setActionToken(data.actionToken)
      setMessage('')
      setScreen('notificationAction')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleResendVerification(event) {
    event.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const formData = new FormData(event.currentTarget)

      const data = await apiRequest('/auth/resend-verification', {
        method: 'POST',
        body: JSON.stringify({
          email: formData.get('email'),
        }),
      })

      if (data.actionToken) {
        setActionToken(data.actionToken)
        setScreen('notificationAction')
      } else {
        setMessage(data.message)
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleForgotPassword(event) {
    event.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const formData = new FormData(event.currentTarget)

      const data = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({
          email: formData.get('email'),
        }),
      })

      if (data.actionToken) {
        setActionToken(data.actionToken)
        setScreen('notificationAction')
      } else {
        setMessage(data.message)
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyNotification() {
    if (!actionToken) return

    setLoading(true)
    setMessage('')

    try {
      const data = await apiRequest(
        `/auth/verify-email/${encodeURIComponent(actionToken)}`
      )

      setActionToken(null)
      setMessage(data.message || 'Cuenta verificada correctamente.')
      setScreen('login')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  function handleOpenPasswordReset() {
    if (!actionToken) return

    setResetToken(actionToken)
    setScreen('resetPassword')
  }

  async function handleResetPassword(event) {
    event.preventDefault()
    setMessage('')

    const formData = new FormData(event.currentTarget)
    const password = formData.get('password')
    const confirmPassword = formData.get('confirmPassword')

    if (password !== confirmPassword) {
      setMessage('Las contraseñas no coinciden.')
      return
    }

    setLoading(true)

    try {
      const data = await apiRequest(
        `/auth/reset-password/${encodeURIComponent(resetToken)}`,
        {
          method: 'POST',
          body: JSON.stringify({ password }),
        }
      )

      setResetToken(null)
      setActionToken(null)
      setMessage(
        data.message ||
        'Tu contraseña fue cambiada correctamente. Ya podés iniciar sesión.'
      )
      setScreen('login')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  function handleOpenCreateWorkspace() {
    setWorkspaceName('')
    setWorkspaceDescription('')
    setMessage('')
    setShowCreateWorkspace(true)
  }

  function handleCloseCreateWorkspace() {
    setShowCreateWorkspace(false)
    setWorkspaceName('')
    setWorkspaceDescription('')
  }

  async function handleCreateWorkspace(event) {
    event.preventDefault()

    const name = workspaceName.trim()
    const description = workspaceDescription.trim()

    if (!name) {
      setMessage('Ingresá un nombre para el workspace.')
      return
    }

    setMessage('')
    setLoading(true)

    try {
      const createdData = await apiRequest('/workspaces', {
        method: 'POST',
        body: JSON.stringify({
          name,
          description,
        }),
      })

      const createdWorkspace = createdData.workspace
      const updatedWorkspaces = await loadWorkspaces()

      const workspaceWithRole = updatedWorkspaces.find(
        (workspace) => workspace._id === createdWorkspace._id
      )

      if (!workspaceWithRole) {
        throw new Error(
          'El workspace se creó, pero no se pudo recuperar de la lista.'
        )
      }

      setSelectedWorkspace(workspaceWithRole)
      setShowCreateWorkspace(false)
      setWorkspaceName('')
      setWorkspaceDescription('')
      setScreen('workspace')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Eliminar un workspace (la confirmación se realiza en HomeScreen).
  async function handleDeleteWorkspace(workspaceId) {
    setMessage('')
    setLoading(true)

    try {
      const data = await apiRequest(`/workspaces/${workspaceId}`, {
        method: 'DELETE',
      })

      await loadWorkspaces()

      if (selectedWorkspace?._id === workspaceId) {
        setSelectedWorkspace(null)
      }

      setMessage(data.message || 'Workspace eliminado correctamente.')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  function handleSelectWorkspace(workspace) {
    setSelectedWorkspace(workspace)
    setMessage('')
    setScreen('workspace')
  }

  function handleLogout() {
    localStorage.removeItem('auth_token')

    setCurrentUser(null)
    setWorkspaces([])
    setSelectedWorkspace(null)
    setShowCreateWorkspace(false)
    setMessage('')
    setScreen('login')
  }

  if (screen === 'restoring') {
    return (
      <main className="auth-layout">
        <section className="auth-main">
          <div className="auth-card">
            <h2>Slack</h2>
            <p>Restaurando tu sesión...</p>
          </div>
        </section>
      </main>
    )
  }

  if (screen === 'verifying') {
    return (
      <main className="auth-layout">
        <section className="auth-main">
          <div className="auth-card">
            <h2>Verificando tu correo electrónico...</h2>
            <p>Estamos confirmando tu dirección. Esperá un momento.</p>
          </div>
        </section>
      </main>
    )
  }

  if (screen === 'notificationAction') {
    return (
      <NotificationActionScreen
        token={actionToken}
        onVerify={handleVerifyNotification}
        onResetPassword={handleOpenPasswordReset}
        onBack={() => {
          setActionToken(null)
          setMessage('')
          setScreen('login')
        }}
        loading={loading}
      />
    )
  }

  if (screen === 'login') {
    return (
      <LoginScreen
        onSubmit={handleLogin}
        onRegister={() => {
          setMessage('')
          setScreen('register')
        }}
        onForgotPassword={() => {
          setMessage('')
          setScreen('forgotPassword')
        }}
        onResendVerification={handleResendVerification}
        message={message}
        loading={loading}
      />
    )
  }

  if (screen === 'register') {
    return (
      <RegisterScreen
        onSubmit={handleRegister}
        onLogin={() => {
          setMessage('')
          setScreen('login')
        }}
        message={message}
        loading={loading}
      />
    )
  }

  if (screen === 'forgotPassword') {
    return (
      <ForgotPasswordScreen
        onSubmit={handleForgotPassword}
        onLogin={() => {
          setMessage('')
          setScreen('login')
        }}
        message={message}
        loading={loading}
      />
    )
  }

  if (screen === 'resetPassword') {
    return (
      <ResetPasswordScreen
        onSubmit={handleResetPassword}
        message={message}
        loading={loading}
      />
    )
  }

  if (screen === 'home') {
    return (
      <>
        <HomeScreen
          workspaces={workspaces}
          onSelectWorkspace={handleSelectWorkspace}
          onCreateWorkspace={handleOpenCreateWorkspace}
          onDeleteWorkspace={handleDeleteWorkspace}
          onLogout={handleLogout}
          message={message}
          loading={loading}
        />

        {showCreateWorkspace && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.55)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
              zIndex: 1000,
            }}
          >
            <form
              onSubmit={handleCreateWorkspace}
              style={{
                backgroundColor: '#ffffff',
                color: '#222222',
                width: '100%',
                maxWidth: '440px',
                padding: '28px',
                borderRadius: '12px',
                boxShadow: '0 12px 40px rgba(0,0,0,0.2)',
              }}
            >
              <h2 style={{ marginTop: 0 }}>Crear workspace</h2>

              <p>Elegí un nombre para tu espacio de trabajo.</p>

              <label
                htmlFor="workspace-name"
                style={{ display: 'block', marginBottom: '8px' }}
              >
                Nombre del workspace
              </label>

              <input
                id="workspace-name"
                name="name"
                type="text"
                value={workspaceName}
                onChange={(event) => setWorkspaceName(event.target.value)}
                placeholder="Ej.: Mi equipo"
                maxLength={80}
                required
                autoFocus
                style={{
                  boxSizing: 'border-box',
                  width: '100%',
                  padding: '12px',
                  marginBottom: '18px',
                  border: '1px solid #cccccc',
                  borderRadius: '6px',
                }}
              />

              <label
                htmlFor="workspace-description"
                style={{ display: 'block', marginBottom: '8px' }}
              >
                Descripción (opcional)
              </label>

              <textarea
                id="workspace-description"
                name="description"
                value={workspaceDescription}
                onChange={(event) =>
                  setWorkspaceDescription(event.target.value)
                }
                placeholder="¿Para qué vas a usar este espacio?"
                rows={3}
                maxLength={300}
                style={{
                  boxSizing: 'border-box',
                  width: '100%',
                  padding: '12px',
                  marginBottom: '22px',
                  border: '1px solid #cccccc',
                  borderRadius: '6px',
                  resize: 'vertical',
                  fontFamily: 'inherit',
                }}
              />

              {message && (
                <p role="alert" style={{ color: '#b42318' }}>
                  {message}
                </p>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '10px',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  onClick={handleCloseCreateWorkspace}
                  disabled={loading}
                >
                  Cancelar
                </button>

                <button type="submit" disabled={loading}>
                  {loading ? 'Creando...' : 'Crear workspace'}
                </button>
              </div>
            </form>
          </div>
        )}
      </>
    )
  }

  if (screen === 'workspace' && selectedWorkspace) {
    return (
      <WorkspaceScreen
        workspace={selectedWorkspace}
        currentUser={currentUser}
        onBack={() => setScreen('home')}
      />
    )
  }

  return null
}

export default App
