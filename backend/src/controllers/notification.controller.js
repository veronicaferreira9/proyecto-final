
import Notification from '../models/Notification.js'
import { hashActionToken } from '../services/notification.service.js'

// Obtener las notificaciones del usuario autenticado.
export const getMyNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            recipient: req.user.id
        })
            .populate('relatedInvitation')
            .sort({ createdAt: -1 })

        return res.status(200).json({ notifications })
    } catch (error) {
        console.error('Error al obtener notificaciones:', error.message)

        return res.status(500).json({
            message: 'No se pudieron obtener las notificaciones.'
        })
    }
}

// Marcar una notificación propia como leída.
export const markNotificationAsRead = async (req, res) => {
    try {
        const { notificationId } = req.params

        const notification = await Notification.findOneAndUpdate(
            {
                _id: notificationId,
                recipient: req.user.id
            },
            { isRead: true },
            { new: true }
        )

        if (!notification) {
            return res.status(404).json({
                message: 'Notificación no encontrada.'
            })
        }

        return res.status(200).json({
            message: 'Notificación marcada como leída.',
            notification
        })
    } catch (error) {
        console.error('Error al marcar notificación:', error.message)

        return res.status(500).json({
            message: 'No se pudo actualizar la notificación.'
        })
    }
}

// Consultar una notificación mediante su acceso temporal.
export const getActionNotification = async (req, res) => {
    try {
        const { token } = req.params

        if (!token) {
            return res.status(400).json({
                message: 'Falta el acceso a la notificación.'
            })
        }

        const tokenHash = hashActionToken(token)

        const notification = await Notification.findOne({
            actionTokenHash: tokenHash,
            isCompleted: false,
            expiresAt: { $gt: new Date() }
        }).select('type title message expiresAt')

        if (!notification) {
            return res.status(404).json({
                message: 'La notificación no existe, venció o ya fue utilizada.'
            })
        }

        return res.status(200).json({
            notification
        })
    } catch (error) {
        console.error('Error al consultar notificación:', error.message)

        return res.status(500).json({
            message: 'No se pudo consultar la notificación.'
        })
    }
}
