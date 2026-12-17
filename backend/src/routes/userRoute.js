
import express from 'express'

import {
    getMyProfile,
    updateMyProfile,
    deleteMyAccount
} from '../controllers/userController.js'

import authMiddleware from '../middlewares/auth.middleware.js'

const router = express.Router()

// READ: Consultar el perfil del usuario autenticado
router.get('/me', authMiddleware, getMyProfile)

// UPDATE: Actualizar el perfil del usuario autenticado
router.put('/me', authMiddleware, updateMyProfile)

// DELETE: Eliminar la cuenta del usuario autenticado
router.delete('/me', authMiddleware, deleteMyAccount)

export default router