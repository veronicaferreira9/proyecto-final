
import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import connectDB from './config/database.js'
import authRoutes from './routes/auth.routes.js'
import workspaceRoutes from './routes/workspace.routes.js'
import channelRoutes from './routes/channel.routes.js'
import messageRoutes from './routes/message.routes.js'
import invitationRoutes from './routes/invitation.routes.js'
import notificationRoutes from './routes/notification.routes.js'
import productRoutes from './routes/productRoute.js'
import categoryRoutes from './routes/categoryRoute.js'
import userRoute from './routes/userRoute.js'

dotenv.config()

const app = express()

const allowedOrigins = [
    process.env.FRONTEND_URL,
    'http://localhost:5173'
]

app.use(cors({
    origin: (origin, callback) => {
        if (
            !origin ||
            allowedOrigins.includes(origin) ||
            /^https:\/\/proyecto-final-[a-z0-9-]+-veronica-ferreira\.vercel\.app$/.test(origin)
        ) {
            callback(null, true)
        } else {
            callback(new Error('No permitido por CORS'))
        }
    }
}))

app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/workspaces', workspaceRoutes)
app.use('/api/workspaces', channelRoutes)
app.use('/api/workspaces', messageRoutes)
app.use('/api/workspaces', invitationRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/products', productRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/users', userRoute)

const PORT = process.env.PORT || 8081

app.get('/', (req, res) => {
    res.send('Backend funcionando correctamente')
})

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Servidor escuchando en http://localhost:${PORT}`)
    })
})
