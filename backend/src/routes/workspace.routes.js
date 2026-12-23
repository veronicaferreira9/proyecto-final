
import express from 'express'
import {
    createWorkspace,
    getMyWorkspaces,
    getWorkspaceMembers,
    updateMemberRole,
    removeWorkspaceMember,
    deleteWorkspace
} from '../controllers/workspace.controller.js'
import authMiddleware from '../middlewares/auth.middleware.js'

const router = express.Router()

// Crear workspace
router.post('/', authMiddleware, createWorkspace)

// Obtener mis workspaces
router.get('/', authMiddleware, getMyWorkspaces)

// Eliminar workspace (solo Owner)
router.delete('/:workspaceId', authMiddleware, deleteWorkspace)

// Obtener los miembros de un workspace
router.get('/:workspaceId/members', authMiddleware, getWorkspaceMembers)

// Cambiar el rol de un integrante (solo Owner)
router.patch('/:workspaceId/members/:memberId/role', authMiddleware, updateMemberRole)

// Quitar un integrante del workspace (Owner o Admin según permisos)
router.delete('/:workspaceId/members/:memberId', authMiddleware, removeWorkspaceMember)

export default router

