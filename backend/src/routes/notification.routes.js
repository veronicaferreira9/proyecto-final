
import express from 'express'

import {
    getMyNotifications,
    markNotificationAsRead,
    getActionNotification
} from '../controllers/notification.controller.js'

import authMiddleware from '../middlewares/auth.middleware.js'

const router = express.Router()

// Notificaciones del usuario autenticado.
router.get('/', authMiddleware, getMyNotifications)

// Marcar una notificación propia como leída.
router.patch('/:notificationId/read', authMiddleware, markNotificationAsRead)

// Consultar una notificación mediante su token temporal.
router.get('/action/:token', getActionNotification)

export default router
