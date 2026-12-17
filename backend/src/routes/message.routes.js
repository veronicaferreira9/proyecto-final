import express from 'express'
import {
    getChannelMessages,
    createMessage,
    updateMessage,
    deleteMessage
} from '../controllers/message.controller.js'
import authMiddleware from '../middlewares/auth.middleware.js'

const router = express.Router()

// Obtener mensajes de un canal
router.get(
    '/:workspaceId/channels/:channelId/messages',
    authMiddleware,
    getChannelMessages
)

// Enviar un mensaje
router.post(
    '/:workspaceId/channels/:channelId/messages',
    authMiddleware,
    createMessage
)

// Editar un mensaje
router.patch(
    '/:workspaceId/channels/:channelId/messages/:messageId',
    authMiddleware,
    updateMessage
)

// Eliminar un mensaje
router.delete(
    '/:workspaceId/channels/:channelId/messages/:messageId',
    authMiddleware,
    deleteMessage
)

export default router
