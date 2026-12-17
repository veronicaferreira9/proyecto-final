
import express from 'express'

import {
    register,
    login,
    verifyEmail,
    resendVerificationEmail,
    forgotPassword,
    resetPassword
} from '../controllers/auth.controller.js'

import authMiddleware from '../middlewares/auth.middleware.js'

const router = express.Router()

// Registro e inicio de sesión
router.post('/register', register)
router.post('/login', login)

// Verificación del correo electrónico
router.get('/verify-email/:token', verifyEmail)
router.post('/resend-verification', resendVerificationEmail)

// Recuperación de contraseña
router.post('/forgot-password', forgotPassword)
router.post('/reset-password/:token', resetPassword)

// Perfil del usuario autenticado
router.get('/profile', authMiddleware, (req, res) => {
    res.status(200).json({
        message: 'Acceso autorizado',
        user: req.user
    })
})

export default router

