
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'No autorizado. Token no proporcionado.'
            })
        }

        const token = authHeader.split(' ')[1]

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await User.findById(decoded.id)

        if (!user) {
            return res.status(401).json({
                message: 'Usuario no encontrado.'
            })
        }

        if (!user.isEmailVerified) {
            return res.status(403).json({
                message: 'Debés verificar tu correo electrónico para acceder.'
            })
        }

        if (decoded.tokenVersion !== user.tokenVersion) {
            return res.status(401).json({
                message: 'La sesión dejó de ser válida. Iniciá sesión nuevamente.'
            })
        }

        req.user = {
            id: user._id
        }

        next()
    } catch (error) {
        return res.status(401).json({
            message: 'Token inválido o expirado.'
        })
    }
}

export default authMiddleware
