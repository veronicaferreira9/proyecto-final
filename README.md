# Proyecto Final

Aplicación web de comunicación y gestión de espacios de trabajo, inspirada en Slack. Permite registrar usuarios, iniciar sesión, crear espacios de trabajo, administrar miembros y canales, intercambiar mensajes y gestionar invitaciones y notificaciones.

## Aplicación publicada

- **Frontend:** https://proyecto-final-gold-ten.vercel.app
- **Backend:** https://proyecto-final-az3v.onrender.com
- **Repositorio:** https://github.com/veronicaferreira9/proyecto-final

## Tecnologías utilizadas

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express 5
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

### Servicios externos
- Brevo API para el envío de correos electrónicos.

## Estructura del proyecto

```text
proyecto-final/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── server.js
│   └── package.json
│
└── README.md
```

## Instalación y ejecución local

Se necesita tener instalado Node.js y contar con una base de datos MongoDB.

### 1. Clonar el repositorio

```bash
git clone https://github.com/veronicaferreira9/proyecto-final.git
cd proyecto-final
```

### 2. Configurar el backend

Ingresar a la carpeta:

```bash
cd backend
```

Instalar las dependencias:

```bash
npm install
```

Crear un archivo `.env` dentro de la carpeta `backend`, tomando como referencia las siguientes variables:

```env
PORT=8081
MONGO_URI=tu_conexion_a_mongodb
JWT_SECRET=tu_secreto_jwt
FRONTEND_URL=http://localhost:5173
BREVO_API_KEY=tu_clave_de_brevo
```

**Descripción de las variables:**

| Variable | Descripción |
|---|---|
| `PORT` | Puerto en el que se ejecuta el servidor. |
| `MONGO_URI` | Cadena de conexión a MongoDB. |
| `JWT_SECRET` | Clave secreta utilizada para firmar los tokens JWT. |
| `FRONTEND_URL` | URL del frontend para la configuración de CORS. |
| `BREVO_API_KEY` | Clave de acceso a la API de Brevo para el servicio de correo. |

No compartir ni subir el archivo `.env` al repositorio. Se deben utilizar credenciales propias y mantenerlas privadas.

Iniciar el servidor:

```bash
node src/server.js
```

El backend estará disponible en:

```text
http://localhost:8081
```

### 3. Configurar el frontend

Abrir otra terminal e ingresar a la carpeta:

```bash
cd frontend
```

Instalar las dependencias:

```bash
npm install
```

Crear un archivo `.env` con la URL del backend:

```env
VITE_API_URL=http://localhost:8081/api
```

Iniciar el frontend:

```bash
npm run dev
```

La aplicación estará disponible en:

```text
http://localhost:5173
```

## Autenticación

Las rutas de autenticación utilizan el prefijo:

```text
/api/auth
```

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/register` | Registrar un usuario. |
| POST | `/login` | Iniciar sesión. |
| GET | `/verify-email/:token` | Verificar el correo electrónico. |
| POST | `/resend-verification` | Solicitar nuevamente la verificación. |
| POST | `/forgot-password` | Solicitar recuperación de contraseña. |
| POST | `/reset-password/:token` | Restablecer la contraseña. |
| GET | `/profile` | Obtener el perfil del usuario autenticado. |

### Ejemplo: registrar un usuario

`POST /api/auth/register`

```json
{
  "name": "Usuario de prueba",
  "email": "usuario@example.com",
  "password": "Password123!"
}
```

### Ejemplo: iniciar sesión

`POST /api/auth/login`

```json
{
  "email": "usuario@example.com",
  "password": "Password123!"
}
```

El inicio de sesión requiere que el correo electrónico esté verificado.

Las rutas protegidas requieren autenticación mediante un token JWT:

```text
Authorization: Bearer TU_TOKEN
```

## Espacios de trabajo

Las rutas de espacios de trabajo utilizan el prefijo:

```text
/api/workspaces
```

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/` | Crear un espacio de trabajo. |
| GET | `/` | Obtener los espacios de trabajo del usuario. |
| DELETE | `/:workspaceId` | Eliminar un espacio de trabajo. |
| GET | `/:workspaceId/members` | Obtener los miembros. |
| PATCH | `/:workspaceId/members/:memberId/role` | Modificar el rol de un miembro. |
| DELETE | `/:workspaceId/members/:memberId` | Quitar un miembro del espacio. |

### Ejemplo: crear un espacio de trabajo

`POST /api/workspaces`

```json
{
  "name": "Equipo de desarrollo",
  "description": "Espacio de trabajo para el equipo."
}
```

El usuario que crea el espacio queda registrado como propietario (`owner`).

### Roles y permisos

- **Owner:** propietario del espacio de trabajo. Puede administrar el espacio y sus miembros.
- **Admin:** puede administrar canales y gestionar determinadas acciones sobre los miembros.
- **Member:** participa en los canales y conversaciones del espacio.

## Canales

Los canales pertenecen a un espacio de trabajo y utilizan el siguiente prefijo:

```text
/api/workspaces/:workspaceId/channels
```

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/` | Crear un canal. |
| GET | `/` | Obtener los canales activos. |
| GET | `/archived` | Obtener los canales archivados. |
| PATCH | `/:channelId` | Modificar nombre o descripción. |
| PATCH | `/:channelId/archive` | Archivar un canal. |
| PATCH | `/:channelId/restore` | Restaurar un canal. |
| DELETE | `/:channelId` | Eliminar un canal y sus mensajes. |

### Ejemplo: crear un canal

`POST /api/workspaces/ID_DEL_WORKSPACE/channels`

```json
{
  "name": "general",
  "description": "Canal general del equipo."
}
```

La creación y administración de canales está reservada al propietario y a los administradores.

## Mensajes

Los mensajes pertenecen a un canal específico.

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/workspaces/:workspaceId/channels/:channelId/messages` | Obtener los mensajes de un canal. |
| POST | `/api/workspaces/:workspaceId/channels/:channelId/messages` | Crear un mensaje. |
| PATCH | `/api/workspaces/:workspaceId/channels/:channelId/messages/:messageId` | Editar un mensaje. |
| DELETE | `/api/workspaces/:workspaceId/channels/:channelId/messages/:messageId` | Eliminar un mensaje. |

### Ejemplo: enviar un mensaje

`POST /api/workspaces/ID_DEL_WORKSPACE/channels/ID_DEL_CHANNEL/messages`

```json
{
  "content": "¡Hola equipo! ¿Cómo están?"
}
```

Los miembros activos pueden participar en los canales. La edición y eliminación de mensajes está permitida al autor del mensaje y a los usuarios con permisos de administración correspondientes.

## Invitaciones

Las invitaciones utilizan el prefijo:

```text
/api/workspaces
```

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/:workspaceId/invitations` | Invitar a un usuario registrado. |
| POST | `/:workspaceId/invitations/email` | Crear una invitación mediante correo electrónico. |
| GET | `/invitations` | Obtener las invitaciones pendientes del usuario. |
| PATCH | `/invitations/:invitationId` | Aceptar o rechazar una invitación interna. |
| POST | `/invitations/accept-email` | Aceptar una invitación enviada por correo. |

### Ejemplo: invitar a un usuario registrado

`POST /api/workspaces/ID_DEL_WORKSPACE/invitations`

```json
{
  "invitedUserId": "ID_DEL_USUARIO"
}
```

### Ejemplo: invitar mediante correo electrónico

`POST /api/workspaces/ID_DEL_WORKSPACE/invitations/email`

```json
{
  "email": "nuevo.usuario@example.com"
}
```

### Ejemplo: responder una invitación interna

`PATCH /api/workspaces/invitations/ID_DE_LA_INVITACION`

```json
{
  "response": "accepted"
}
```

El valor de `response` puede ser `accepted` o `rejected`.

Las invitaciones por correo tienen una vigencia de 24 horas. Para aceptar una invitación por correo, el usuario debe iniciar sesión con la cuenta destinataria y tener su correo verificado.

La administración de invitaciones está reservada al propietario y a los administradores del espacio de trabajo.

## Notificaciones

Las notificaciones utilizan el prefijo:

```text
/api/notifications
```

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/` | Obtener las notificaciones del usuario autenticado. |
| PATCH | `/:notificationId/read` | Marcar una notificación como leída. |
| GET | `/action/:token` | Consultar una notificación mediante un acceso temporal. |

Las notificaciones pertenecen a un destinatario y se ordenan desde la más reciente. Los accesos temporales tienen una fecha de vencimiento y dejan de estar disponibles cuando se completan o expiran.

## Otros módulos

El servidor también tiene montados los siguientes módulos:

- `/api/products`
- `/api/categories`
- `/api/users`

## Seguridad y consideraciones

- Las contraseñas se almacenan utilizando hashing con bcryptjs.
- La autenticación utiliza tokens JWT con vencimiento.
- Las operaciones protegidas requieren autenticación.
- Se aplican controles de permisos según el rol del usuario en cada espacio de trabajo.
- Los tokens temporales para acciones de notificación se almacenan mediante hash y cuentan con vencimiento.
- Las notificaciones solo pueden ser consultadas y modificadas por su destinatario, salvo los accesos temporales previstos para acciones específicas.
- Las variables de entorno y las claves de servicios externos deben mantenerse privadas.

## Pruebas de la API

Las peticiones pueden probarse utilizando herramientas como Postman o Thunder Client.

Para probar las rutas protegidas:

1. Registrar un usuario.
2. Completar la verificación del correo electrónico.
3. Iniciar sesión.
4. Copiar el token JWT de la respuesta.
5. Configurar el encabezado `Authorization` con el formato `Bearer TOKEN`.
6. Probar las operaciones de espacios de trabajo, canales, mensajes, invitaciones y notificaciones.

**Importante:** para probar el envío real de correos se necesita una cuenta de Brevo habilitada para enviar y una clave API válida. La disponibilidad del servicio depende del estado de esa cuenta.

---

**Desarrollado como proyecto final del curso Programador Web Inicial – UTN.**

