
import express from 'express'
import {
    createChannel,
    getWorkspaceChannels,
    updateChannel,
    archiveChannel,
    getArchivedChannels,
    restoreChannel,
    deleteChannel
} from '../controllers/channel.controller.js'
import authMiddleware from '../middlewares/auth.middleware.js'

const router = express.Router()

// Crear un canal
router.post('/:workspaceId/channels', authMiddleware, createChannel)

// Obtener canales activos
router.get('/:workspaceId/channels', authMiddleware, getWorkspaceChannels)

// Obtener canales archivados
router.get('/:workspaceId/channels/archived', authMiddleware, getArchivedChannels)

// Restaurar canal
router.patch('/:workspaceId/channels/:channelId/restore', authMiddleware, restoreChannel)

// Editar canal
router.patch('/:workspaceId/channels/:channelId', authMiddleware, updateChannel)

// Archivar canal
router.patch('/:workspaceId/channels/:channelId/archive', authMiddleware, archiveChannel)

// Eliminar canal y sus mensajes (Owner o Admin)
router.delete('/:workspaceId/channels/:channelId', authMiddleware, deleteChannel)

export default router
