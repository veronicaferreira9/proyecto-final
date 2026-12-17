
import Workspace from '../models/Workspace.js'
import Member from '../models/Member.js'

// Crear workspace
export const createWorkspace = async (req, res) => {
    try {
        const { name, description } = req.body

        const workspace = await Workspace.create({
            name,
            description,
            createdBy: req.user.id
        })

        await Member.create({
            user: req.user.id,
            workspace: workspace._id,
            role: 'owner',
            status: 'active'
        })

        res.status(201).json({
            message: 'Workspace creado correctamente',
            workspace
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error al crear workspace',
            error: error.message
        })
    }
}

// Obtener los workspaces del usuario autenticado
export const getMyWorkspaces = async (req, res) => {
    try {
        const memberships = await Member.find({
            user: req.user.id,
            status: 'active'
        }).populate('workspace')

        const workspaces = memberships
            .filter(membership => membership.workspace)
            .map(membership => ({
                ...membership.workspace.toObject(),
                role: membership.role
            }))

        res.status(200).json({
            workspaces
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener los workspaces'
        })
    }
}

// Obtener los miembros de un workspace
export const getWorkspaceMembers = async (req, res) => {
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

        const memberships = await Member.find({
            workspace: workspaceId
        })
            .populate('user', 'name avatar')
            .select('-__v')

        res.status(200).json({
            members: memberships.map(membership => ({
                memberId: membership._id,
                user: membership.user,
                role: membership.role,
                status: membership.status
            }))
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener los miembros del workspace'
        })
    }
}

// Cambiar el rol de un integrante (solo Owner)
export const updateMemberRole = async (req, res) => {
    try {
        const { workspaceId, memberId } = req.params
        const { role } = req.body || {}

        if (!['admin', 'member'].includes(role)) {
            return res.status(400).json({
                message: 'El rol debe ser admin o member'
            })
        }

        const requester = await Member.findOne({
            user: req.user.id,
            workspace: workspaceId,
            status: 'active'
        })

        if (!requester) {
            return res.status(403).json({
                message: 'No tenés acceso a este workspace'
            })
        }

        if (requester.role !== 'owner') {
            return res.status(403).json({
                message: 'Solo el Owner puede cambiar los roles'
            })
        }

        const targetMember = await Member.findOne({
            _id: memberId,
            workspace: workspaceId,
            status: 'active'
        })

        if (!targetMember) {
            return res.status(404).json({
                message: 'Integrante no encontrado'
            })
        }

        if (targetMember.role === 'owner') {
            return res.status(403).json({
                message: 'No se puede modificar el rol del Owner'
            })
        }

        targetMember.role = role
        await targetMember.save()

        res.status(200).json({
            message: 'Rol actualizado correctamente',
            member: {
                user: targetMember.user,
                role: targetMember.role,
                status: targetMember.status
            }
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error al actualizar el rol'
        })
    }
}

// Quitar un integrante del workspace
export const removeWorkspaceMember = async (req, res) => {
    try {
        const { workspaceId, memberId } = req.params

        const requester = await Member.findOne({
            user: req.user.id,
            workspace: workspaceId,
            status: 'active'
        })

        if (!requester) {
            return res.status(403).json({
                message: 'No tenés acceso a este workspace'
            })
        }

        if (!['owner', 'admin'].includes(requester.role)) {
            return res.status(403).json({
                message: 'No tenés permisos para quitar integrantes'
            })
        }

        const targetMember = await Member.findOne({
            _id: memberId,
            workspace: workspaceId,
            status: 'active'
        })

        if (!targetMember) {
            return res.status(404).json({
                message: 'Integrante no encontrado'
            })
        }

        if (targetMember.role === 'owner') {
            return res.status(403).json({
                message: 'No se puede quitar al Owner'
            })
        }

        if (requester.role === 'admin' && targetMember.role !== 'member') {
            return res.status(403).json({
                message: 'Un Admin solo puede quitar integrantes con rol Member'
            })
        }

        targetMember.status = 'inactive'
        await targetMember.save()

        res.status(200).json({
            message: 'Integrante quitado del workspace correctamente'
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error al quitar el integrante'
        })
    }
}