# proyecto-final

# Proyecto Final – API CRUD con MongoDB

## Descripción

Aplicación backend desarrollada con Node.js y Express que permite gestionar productos, categorías y usuarios mediante operaciones CRUD (crear, consultar, actualizar y eliminar).

La aplicación utiliza MongoDB como base de datos y Mongoose para modelar los datos y establecer relaciones entre productos y categorías.

También incorpora autenticación mediante JWT, cifrado de contraseñas mediante Bcryptjs y middleware para proteger las rutas.

## Tecnologías utilizadas

- Node.js
- Express 5
- MongoDB
- Mongoose
- JavaScript (ES Modules)
- JSON Web Token (JWT)
- Bcryptjs
- Dotenv
- Nodemailer

## Estructura del proyecto

El backend se encuentra organizado dentro de la carpeta `backend`, con separación de responsabilidades:

- `src/models`: modelos de datos.
- `src/controllers`: lógica de las operaciones CRUD.
- `src/routes`: definición de rutas.
- `src/middlewares`: middleware de autenticación.
- `src/config`: configuración y conexión con MongoDB.
- `src/server.js`: configuración y ejecución del servidor.

## Instalación

Clonar el repositorio:

```bash
git clone URL_DEL_REPOSITORIO
```

Ingresar a la carpeta del backend:

```bash
cd backend
```

Instalar las dependencias:

```bash
npm install
```

### Variables de entorno

Crear un archivo `.env` dentro de la carpeta `backend` y configurar las siguientes variables con los datos correspondientes:

- `PORT`: puerto del servidor.
- `MONGO_URI`: cadena de conexión a MongoDB.
- `JWT_SECRET`: clave secreta para JWT.
- `FRONTEND_URL`: URL del frontend.
- `GMAIL_USER`: correo utilizado para enviar emails.
- `GMAIL_PASSWORD`: contraseña de aplicación de Gmail.

Estas variables permiten configurar el servidor, la conexión con MongoDB, la autenticación JWT, el origen del frontend y el servicio de correo electrónico.

No subir el archivo `.env` a GitHub ni compartir credenciales privadas. Para documentar la configuración, utilizar un archivo `.env.example` con valores de ejemplo.

## Ejecución

Iniciar el servidor en modo desarrollo:

```bash
npm run dev
```

Iniciar el servidor normalmente:

```bash
npm start
```

El servidor utiliza el puerto 8081 por defecto, salvo que se configure otro mediante `PORT`.

## Endpoints

### Autenticación

| Método | Endpoint | Descripción |
| ------ | -------- | ----------- |
| POST | `/api/auth/register` | Registrar usuario |
| POST | `/api/auth/login` | Iniciar sesión |
| GET | `/api/auth/verify-email/:token` | Verificar correo electrónico |
| POST | `/api/auth/resend-verification` | Reenviar verificación |
| POST | `/api/auth/forgot-password` | Solicitar recuperación de contraseña |
| POST | `/api/auth/reset-password/:token` | Restablecer contraseña |
| GET | `/api/auth/profile` | Obtener perfil del usuario autenticado |

### Productos

Todas las rutas CRUD de productos requieren autenticación mediante JWT.

| Método | Endpoint | Descripción |
| ------ | -------- | ----------- |
| POST | `/api/products` | Crear producto |
| GET | `/api/products` | Obtener todos los productos |
| GET | `/api/products/:id` | Obtener producto por ID |
| PUT | `/api/products/:id` | Actualizar producto |
| DELETE | `/api/products/:id` | Eliminar producto |

### Categorías

Todas las rutas CRUD de categorías requieren autenticación mediante JWT.

| Método | Endpoint | Descripción |
| ------ | -------- | ----------- |
| POST | `/api/categories` | Crear categoría |
| GET | `/api/categories` | Obtener todas las categorías |
| GET | `/api/categories/:id` | Obtener categoría por ID |
| PUT | `/api/categories/:id` | Actualizar categoría |
| DELETE | `/api/categories/:id` | Eliminar categoría |

### Usuarios

Las operaciones sobre el perfil requieren autenticación mediante JWT y permiten gestionar la propia cuenta del usuario autenticado.

| Método | Endpoint | Descripción |
| ------ | -------- | ----------- |
| POST | `/api/auth/register` | Crear usuario mediante registro |
| GET | `/api/users/me` | Consultar perfil propio |
| PUT | `/api/users/me` | Actualizar perfil propio |
| DELETE | `/api/users/me` | Eliminar cuenta propia |

### Autenticación de rutas protegidas

Para acceder a las rutas protegidas, enviar el token JWT en el encabezado:

```http
Authorization: Bearer TU_TOKEN
```

El token se obtiene al iniciar sesión mediante `/api/auth/login`.

## Ejemplos de peticiones

### Registrar un usuario

POST `/api/auth/register`

```json
{
    "name": "Usuario de prueba",
    "email": "usuario@example.com",
    "password": "Password123"
}
```

### Crear una categoría

POST `/api/categories`

```json
{
    "name": "Electrónica",
    "description": "Productos electrónicos y accesorios"
}
```

### Crear un producto

POST `/api/products`

```json
{
    "name": "Notebook Lenovo",
    "description": "Notebook para uso personal",
    "price": 850000,
    "stock": 10,
    "category": "ID_DE_LA_CATEGORIA"
}
```

## Relación entre productos y categorías

Los productos contienen una referencia a una categoría mediante `ObjectId` de MongoDB.

Se utiliza el método `populate()` de Mongoose para obtener los datos completos de la categoría relacionada al consultar los productos.

Además, se verifica que la categoría exista antes de crear o actualizar un producto y se impide eliminar categorías que tengan productos asociados.

## Autenticación y seguridad

- Autenticación mediante JSON Web Token.
- Middleware para proteger las rutas.
- Verificación de existencia del usuario.
- Verificación del correo electrónico.
- Control de vigencia de sesiones mediante `tokenVersion`.
- Contraseñas almacenadas mediante hash con Bcryptjs.
- Protección de información sensible del usuario.

## Pruebas

Las operaciones CRUD fueron probadas mediante Postman, verificando las respuestas del servidor y la persistencia de los datos en MongoDB.

También se verificó la relación entre productos y categorías mediante `populate()`, así como la protección de categorías asociadas a productos.

Se probaron las operaciones de consulta, actualización y eliminación del perfil del usuario autenticado.
