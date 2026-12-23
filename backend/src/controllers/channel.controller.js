
import mongoose from 'mongoose'
import Channel from '../models/Channel.js'
import Member from '../models/Member.js'
import Message from '../models/Message.js'

// Crear un canal dentro de un workspace
export const createChannel = async (req, res) => {
    try {
        const { workspaceId } = req.params
        const { name, description } = req.body

        const membership = await Member.findOne({
            user: req.user.id,
            workspace: workspaceId,
            status: 'active'
        })

        if (!membership) {
            return res.status(403).json({
                message: 'No tenés acceso a este workspace'
            })
        }

        if (!['owner', 'admin'].includes(membership.role)) {
            return res.status(403).json({
                message: 'No tenés permisos para crear canales'
            })
        }

        const channel = await Channel.create({
            name,
            description,
            workspace: workspaceId,
            createdBy: req.user.id
        })

        res.status(201).json({
            message: 'Canal creado correctamente',
            channel
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error al crear el canal',
            error: error.message
        })
    }
}

// Obtener los canales activos de un workspace
export const getWorkspaceChannels = async (req, res) => {
    try {
        const { workspaceId } = req.params

        const membership = await Member.findOne({
            user: req.user.id,
            workspace: workspaceId,
            status: 'active'
        })

        if (!membership) {
            return res.status(403).json({
                message: 'No tenés acceso a este workspace'
            })
        }

        const channels = await Channel.find({
            workspace: workspaceId,
            isArchived: false
        }).sort({ createdAt: 1 })

        res.status(200).json({
            channels
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener los canales del workspace'
        })
    }
}

// Editar un canal
export const updateChannel = async (req, res) => {
    try {
        const { workspaceId, channelId } = req.params
        const { name, description } = req.body

        const membership = await Member.findOne({
            user: req.user.id,
            workspace: workspaceId,
            status: 'active'
        })

        if (!membership) {
            return res.status(403).json({
                message: 'No tenés acceso a este workspace'
            })
        }

        if (!['owner', 'admin'].includes(membership.role)) {
            return res.status(403).json({
                message: 'No tenés permisos para editar canales'
            })
        }

        const updates = {}

        if (name !== undefined) updates.name = name
        if (description !== undefined) updates.description = description

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: 'No se enviaron datos para actualizar'
            })
        }

        const channel = await Channel.findOneAndUpdate(
            {
                _id: channelId,
                workspace: workspaceId,
                isArchived: false
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        )

        if (!channel) {
            return res.status(404).json({
                message: 'Canal no encontrado o archivado'
            })
        }

        res.status(200).json({
            message: 'Canal actualizado correctamente',
            channel
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error al editar el canal',
            error: error.message
        })
    }
}

// Archivar un canal
export const archiveChannel = async (req, res) => {
    try {
        const { workspaceId, channelId } = req.params

        const membership = await Member.findOne({
            user: req.user.id,
            workspace: workspaceId,
            status: 'active'
        })

        if (!membership) {
            return res.status(403).json({
                message: 'No tenés acceso a este workspace'
            })
        }

        if (!['owner', 'admin'].includes(membership.role)) {
            return res.status(403).json({
                message: 'No tenés permisos para archivar canales'
            })
        }

        const channel = await Channel.findOneAndUpdate(
            {
                _id: channelId,
                workspace: workspaceId,
                isArchived: false
            },
            {
                isArchived: true,
                archivedAt: new Date()
            },
            {
                new: true
            }
        )

        if (!channel) {
            return res.status(404).json({
                message: 'Canal no encontrado o ya archivado'
            })
        }

        res.status(200).json({
            message: 'Canal archivado correctamente',
            channel
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error al archivar el canal'
        })
    }
}

// Obtener los canales archivados de un workspace
export const getArchivedChannels = async (req, res) => {
    try {
        const { workspaceId } = req.params

        const membership = await Member.findOne({
            user: req.user.id,
            workspace: workspaceId,
            status: 'active'
        })

        if (!membership) {
            return res.status(403).json({
                message: 'No tenés acceso a este workspace'
            })
        }

        const channels = await Channel.find({
            workspace: workspaceId,
            isArchived: true
        }).sort({ archivedAt: -1 })

        res.status(200).json({
            channels
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener los canales archivados'
        })
    }
}

// Restaurar un canal archivado
export const restoreChannel = async (req, res) => {
    try {
        const { workspaceId, channelId } = req.params

        const membership = await Member.findOne({
            user: req.user.id,
            workspace: workspaceId,
            status: 'active'
        })

        if (!membership) {
            return res.status(403).json({
                message: 'No tenés acceso a este workspace'
            })
        }

        if (!['owner', 'admin'].includes(membership.role)) {
            return res.status(403).json({
                message: 'No tenés permisos para restaurar canales'
            })
        }

        const channel = await Channel.findOneAndUpdate(
            {
                _id: channelId,
                workspace: workspaceId,
                isArchived: true
            },
            {
                isArchived: false,
                archivedAt: null
            },
            {
                new: true
            }
        )

        if (!channel) {
            return res.status(404).json({
                message: 'Canal archivado no encontrado'
            })
        }

        res.status(200).json({
            message: 'Canal restaurado correctamente',
            channel
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error al restaurar el canal'
        })
    }
}

// Eliminar un canal y sus mensajes (Owner o Admin)
export const deleteChannel = async (req, res) => {
    const session = await mongoose.startSession()

    try {
        const { workspaceId, channelId } = req.params

        await session.withTransaction(async () => {
            const membership = await Member.findOne({
                user: req.user.id,
                workspace: workspaceId,
                status: 'active'
            }).session(session)

            if (!membership) {
                const error = new Error('No tenés acceso a este workspace')
                error.status = 403
                throw error
            }

            if (!['owner', 'admin'].includes(membership.role)) {
                const error = new Error('No tenés permisos para eliminar canales')
                error.status = 403
                throw error
            }

            const channel = await Channel.findOne({
                _id: channelId,
                workspace: workspaceId
            }).session(session)

            if (!channel) {
                const error = new Error('Canal no encontrado')
                error.status = 404
                throw error
            }

            await Message.deleteMany({
                channel: channelId
            }).session(session)

            await Channel.deleteOne({
                _id: channelId,
                workspace: workspaceId
            }).session(session)
        })

        res.status(200).json({
            message: 'Canal y sus mensajes eliminados correctamente'
        })
    } catch (error) {
        res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : 'Error al eliminar el canal'
        })
    } finally {
        await session.endSession()
    }
}

