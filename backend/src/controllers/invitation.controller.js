
import crypto from 'node:crypto'

import Invitation from '../models/Invitation.js'
import Member from '../models/Member.js'
import User from '../models/User.js'
import Workspace from '../models/Workspace.js'
import Notification from '../models/Notification.js'
import {
    createNotification
} from '../services/notification.service.js'


// Generar un token aleatorio y guardar solamente su hash.
function generateInvitationToken() {
    const token = crypto.randomBytes(32).toString('hex')

    const tokenHash = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex')

    return { token, tokenHash }
}

// Crear una invitación interna.
export const createInternalInvitation = async (req, res) => {
    try {
        const { workspaceId } = req.params
        const { invitedUserId } = req.body

        const membership = await Member.findOne({
            user: req.user.id,
            workspace: workspaceId,
            status: 'active'
        })

        if (!membership || !['owner', 'admin'].includes(membership.role)) {
            return res.status(403).json({
                message: 'No tenés permisos para invitar miembros.'
            })
        }

        if (!invitedUserId) {
            return res.status(400).json({
                message: 'Debés indicar el usuario que querés invitar.'
            })
        }

        if (invitedUserId.toString() === req.user.id.toString()) {
            return res.status(400).json({
                message: 'No podés invitarte a vos mismo.'
            })
        }

        const invitedUser = await User.findById(invitedUserId)

        if (!invitedUser) {
            return res.status(404).json({
                message: 'No se encontró el usuario que querés invitar.'
            })
        }

        const workspace = await Workspace.findById(workspaceId)

        if (!workspace) {
            return res.status(404).json({
                message: 'Workspace no encontrado.'
            })
        }

        const existingMember = await Member.findOne({
            user: invitedUserId,
            workspace: workspaceId,
            status: 'active'
        })

        if (existingMember) {
            return res.status(409).json({
                message: 'El usuario ya pertenece a este workspace.'
            })
        }

        const existingInvitation = await Invitation.findOne({
            workspace: workspaceId,
            invitedUser: invitedUserId,
            type: 'internal',
            status: 'pending'
        })

        if (existingInvitation) {
            return res.status(409).json({
                message: 'Ya existe una invitación pendiente para este usuario.'
            })
        }

        const invitation = await Invitation.create({
            workspace: workspaceId,
            invitedBy: req.user.id,
            type: 'internal',
            invitedUser: invitedUserId
        })

        await createNotification({
            recipient: invitedUserId,
            type: 'invitation',
            title: 'Nueva invitación',
            message: `Te invitaron a unirte al workspace ${workspace.name}.`,
            relatedInvitation: invitation._id
        })

        return res.status(201).json({
            message: 'Invitación enviada correctamente.',
            invitation
        })
    } catch (error) {
        console.error('Error al crear invitación interna:', error.message)

        return res.status(500).json({
            message: 'Error al crear la invitación.'
        })
    }
}

// Crear una invitación por email sin utilizar un servicio externo.
export const createEmailInvitation = async (req, res) => {
    try {
        const { workspaceId } = req.params
        const email = req.body.email?.trim().toLowerCase()

        const membership = await Member.findOne({
            user: req.user.id,
            workspace: workspaceId,
            status: 'active'
        })

        if (!membership || !['owner', 'admin'].includes(membership.role)) {
            return res.status(403).json({
                message: 'No tenés permisos para invitar miembros.'
            })
        }

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                message: 'Ingresá un email válido.'
            })
        }

        const inviter = await User.findById(req.user.id)
        const workspace = await Workspace.findById(workspaceId)

        if (!workspace) {
            return res.status(404).json({
                message: 'Workspace no encontrado.'
            })
        }

        if (inviter?.email?.toLowerCase() === email) {
            return res.status(400).json({
                message: 'No podés invitarte a vos mismo.'
            })
        }

        const invitedUser = await User.findOne({ email })

        if (invitedUser) {
            const existingMember = await Member.findOne({
                user: invitedUser._id,
                workspace: workspaceId,
                status: 'active'
            })

            if (existingMember) {
                return res.status(409).json({
                    message: 'Este usuario ya pertenece al workspace.'
                })
            }
        }

        const existingInvitation = await Invitation.findOne({
            workspace: workspaceId,
            email,
            type: 'email',
            status: 'pending'
        })

        const now = new Date()

        if (existingInvitation && existingInvitation.expiresAt > now) {
            return res.status(409).json({
                message: 'Ya existe una invitación vigente para este email.'
            })
        }

        const { tokenHash } = generateInvitationToken()
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)

        let invitation = existingInvitation

        if (invitation) {
            invitation.tokenHash = tokenHash
            invitation.expiresAt = expiresAt
            invitation.invitedUser = invitedUser?._id || null

            await invitation.save()
        } else {
            invitation = await Invitation.create({
                workspace: workspaceId,
                invitedBy: req.user.id,
                type: 'email',
                email,
                invitedUser: invitedUser?._id || null,
                tokenHash,
                expiresAt
            })
        }

        if (invitedUser) {
            await createNotification({
                recipient: invitedUser._id,
                type: 'invitation',
                title: 'Nueva invitación',
                message: `Te invitaron a unirte al workspace ${workspace.name}.`,
                relatedInvitation: invitation._id
            })
        }

        return res.status(existingInvitation ? 200 : 201).json({
            message: invitedUser
                ? 'Invitación guardada. El usuario tiene una nueva notificación.'
                : 'Invitación guardada. Se podrá asociar cuando el destinatario cree su cuenta.',
            invitation
        })
    } catch (error) {
        console.error('Error al crear invitación por email:', error.message)

        return res.status(500).json({
            message: 'Error al crear la invitación.'
        })
    }
}

// Obtener las invitaciones internas pendientes del usuario.
export const getMyInvitations = async (req, res) => {
    try {
        const invitations = await Invitation.find({
            invitedUser: req.user.id,
            type: 'internal',
            status: 'pending'
        })
            .populate('workspace', 'name')
            .populate('invitedBy', 'name avatar')

        return res.status(200).json({
            invitations
        })
    } catch (error) {
        console.error('Error al obtener invitaciones:', error.message)

        return res.status(500).json({
            message: 'Error al obtener las invitaciones.'
        })
    }
}

// Aceptar o rechazar una invitación interna.
export const respondToInvitation = async (req, res) => {
    try {
        const { invitationId } = req.params
        const { response } = req.body

        if (!['accepted', 'rejected'].includes(response)) {
            return res.status(400).json({
                message: 'La respuesta debe ser accepted o rejected.'
            })
        }

        const invitation = await Invitation.findOne({
            _id: invitationId,
            invitedUser: req.user.id,
            type: 'internal',
            status: 'pending'
        })

        if (!invitation) {
            return res.status(404).json({
                message: 'Invitación no encontrada o ya respondida.'
            })
        }

        if (response === 'accepted') {
            const existingMember = await Member.findOne({
                user: req.user.id,
                workspace: invitation.workspace
            })

            if (existingMember) {
                return res.status(409).json({
                    message: 'Ya existe una membresía para este workspace.'
                })
            }

            await Member.create({
                user: req.user.id,
                workspace: invitation.workspace,
                role: 'member',
                status: 'active'
            })
        }

        invitation.status = response
        await invitation.save()

        await Notification.updateMany(
            {
                recipient: req.user.id,
                relatedInvitation: invitation._id,
                isCompleted: false
            },
            {
                isCompleted: true
            }
        )

        await createNotification({
            recipient: invitation.invitedBy,
            type: 'invitation',
            title: response === 'accepted'
                ? 'Invitación aceptada'
                : 'Invitación rechazada',
            message: response === 'accepted'
                ? 'Un usuario aceptó tu invitación al workspace.'
                : 'Un usuario rechazó tu invitación al workspace.',
            relatedInvitation: invitation._id
        })

        return res.status(200).json({
            message: response === 'accepted'
                ? 'Invitación aceptada correctamente.'
                : 'Invitación rechazada correctamente.'
        })
    } catch (error) {
        console.error('Error al responder invitación:', error.message)

        return res.status(500).json({
            message: 'Error al responder la invitación.'
        })
    }
}

// Aceptar una invitación recibida por email.
export const acceptEmailInvitation = async (req, res) => {
    try {
        const { invitationId } = req.body

        if (!invitationId) {
            return res.status(400).json({
                message: 'Falta el identificador de la invitación.'
            })
        }

        const invitation = await Invitation.findOne({
            _id: invitationId,
            type: 'email',
            status: 'pending',
            expiresAt: { $gt: new Date() }
        })

        if (!invitation) {
            return res.status(404).json({
                message: 'La invitación no existe, venció o ya fue respondida.'
            })
        }

        const user = await User.findById(req.user.id)

        if (
            !user ||
            user.email.toLowerCase() !== invitation.email.toLowerCase()
        ) {
            return res.status(403).json({
                message: 'Iniciá sesión con el email al que se envió la invitación.'
            })
        }

        if (!user.isEmailVerified) {
            return res.status(403).json({
                message: 'Primero tenés que verificar tu correo electrónico.'
            })
        }

        const existingMember = await Member.findOne({
            user: user._id,
            workspace: invitation.workspace
        })

        if (existingMember) {
            return res.status(409).json({
                message: 'Ya existe una membresía para este workspace.'
            })
        }

        await Member.create({
            user: user._id,
            workspace: invitation.workspace,
            role: 'member',
            status: 'active'
        })

        invitation.status = 'accepted'
        invitation.invitedUser = user._id

        await invitation.save()

        await Notification.updateMany(
            {
                recipient: user._id,
                relatedInvitation: invitation._id,
                isCompleted: false
            },
            {
                isCompleted: true
            }
        )

        await createNotification({
            recipient: invitation.invitedBy,
            type: 'invitation',
            title: 'Invitación aceptada',
            message: `${user.name} aceptó tu invitación al workspace.`,
            relatedInvitation: invitation._id
        })

        return res.status(200).json({
            message: 'Te uniste al workspace correctamente.'
        })
    } catch (error) {
        console.error('Error al aceptar invitación por email:', error.message)

        return res.status(500).json({
            message: 'Error al aceptar la invitación.'
        })
    }
}

