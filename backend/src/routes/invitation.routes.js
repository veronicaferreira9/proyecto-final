
import express from 'express'
import {
    createInternalInvitation,
    createEmailInvitation,
    getMyInvitations,
    respondToInvitation,
    acceptEmailInvitation
} from '../controllers/invitation.controller.js'
import authMiddleware from '../middlewares/auth.middleware.js'

const router = express.Router()

// Enviar invitación interna a un usuario existente
router.post(
    '/:workspaceId/invitations',
    authMiddleware,
    createInternalInvitation
)

// Enviar invitación por email
router.post(
    '/:workspaceId/invitations/email',
    authMiddleware,
    createEmailInvitation
)

// Obtener mis invitaciones internas pendientes
router.get(
    '/invitations',
    authMiddleware,
    getMyInvitations
)

// Aceptar o rechazar una invitación interna
router.patch(
    '/invitations/:invitationId',
    authMiddleware,
    respondToInvitation
)

// Aceptar una invitación recibida por email
router.post(
    '/invitations/accept-email',
    authMiddleware,
    acceptEmailInvitation
)

export default router
