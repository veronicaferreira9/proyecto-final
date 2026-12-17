
import crypto from 'crypto'

import Invitation from '../models/Invitation.js'
import Member from '../models/Member.js'
import User from '../models/User.js'
import { sendEmail } from '../services/email.service.js'

// Generar un token aleatorio y guardar solamente su hash
function generateInvitationToken() {
    const token = crypto.randomBytes(32).toString('hex')

    const tokenHash = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex')

    return { token, tokenHash }
}

function escapeHtml(value = '') {
    return value.replace(/[&<>"']/g, (character) => {
        const entities = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }

        return entities[character]
    })
}

// Crear una invitación interna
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
                message: 'No tenés permisos para invitar miembros'
            })
        }

        if (!invitedUserId) {
            return res.status(400).json({
                message: 'Debés indicar el usuario que querés invitar'
            })
        }

        if (invitedUserId.toString() === req.user.id.toString()) {
            return res.status(400).json({
                message: 'No podés invitarte a vos mismo'
            })
        }

        const existingMember = await Member.findOne({
            user: invitedUserId,
            workspace: workspaceId,
            status: 'active'
        })

        if (existingMember) {
            return res.status(409).json({
                message: 'El usuario ya pertenece a este workspace'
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
                message: 'Ya existe una invitación pendiente para este usuario'
            })
        }

        const invitation = await Invitation.create({
            workspace: workspaceId,
            invitedBy: req.user.id,
            type: 'internal',
            invitedUser: invitedUserId
        })

        return res.status(201).json({
            message: 'Invitación enviada correctamente',
            invitation
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Error al crear la invitación',
            error: error.message
        })
    }
}

// Crear y enviar una invitación por email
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
                message: 'No tenés permisos para invitar miembros'
            })
        }

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                message: 'Ingresá un email válido'
            })
        }

        const inviter = await User.findById(req.user.id)

        const workspace = await Invitation.db
            .model('Workspace')
            .findById(workspaceId)
            .select('name')

        if (!workspace) {
            return res.status(404).json({
                message: 'Workspace no encontrado'
            })
        }

        if (inviter?.email?.toLowerCase() === email) {
            return res.status(400).json({
                message: 'No podés invitarte a vos mismo'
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
                    message: 'Este usuario ya pertenece al workspace'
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
                message: 'Ya existe una invitación vigente para este email'
            })
        }

        const { token, tokenHash } = generateInvitationToken()
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)

        let invitation = existingInvitation
        let previousTokenHash
        let previousExpiresAt

        if (invitation) {
            previousTokenHash = invitation.tokenHash
            previousExpiresAt = invitation.expiresAt

            invitation.tokenHash = tokenHash
            invitation.expiresAt = expiresAt

            await invitation.save()
        } else {
            invitation = await Invitation.create({
                workspace: workspaceId,
                invitedBy: req.user.id,
                type: 'email',
                email,
                tokenHash,
                expiresAt
            })
        }

        const invitationUrl =
            `${process.env.FRONTEND_URL}/?acceptInvitation=${token}`

        try {
            await sendEmail({
                to: email,
                subject: `Invitación al workspace ${workspace.name}`,
                text:
                    `Recibiste una invitación para unirte a ${workspace.name}. ` +
                    `Ingresá a este enlace para continuar: ${invitationUrl}. ` +
                    `La invitación vence en 24 horas.`,
                html: `
                    <h2>Invitación a ${escapeHtml(workspace.name)}</h2>
                    <p>Recibiste una invitación para unirte a este workspace.</p>
                    <p>
                        <a href="${invitationUrl}">
                            Ver invitación
                        </a>
                    </p>
                    <p>La invitación vence en 24 horas.</p>
                `
            })
        } catch (emailError) {
            if (existingInvitation) {
                invitation.tokenHash = previousTokenHash
                invitation.expiresAt = previousExpiresAt
                await invitation.save()
            } else {
                await Invitation.findByIdAndDelete(invitation._id)
            }

            throw emailError
        }

        return res.status(existingInvitation ? 200 : 201).json({
            message: existingInvitation
                ? 'Invitación vencida renovada y enviada correctamente'
                : 'Invitación enviada correctamente'
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Error al enviar la invitación',
            error: error.message
        })
    }
}

// Obtener las invitaciones internas pendientes del usuario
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
        return res.status(500).json({
            message: 'Error al obtener las invitaciones'
        })
    }
}

// Aceptar o rechazar una invitación interna
export const respondToInvitation = async (req, res) => {
    try {
        const { invitationId } = req.params
        const { response } = req.body

        if (!['accepted', 'rejected'].includes(response)) {
            return res.status(400).json({
                message: 'La respuesta debe ser accepted o rejected'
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
                message: 'Invitación no encontrada o ya respondida'
            })
        }

        if (response === 'accepted') {
            const existingMember = await Member.findOne({
                user: req.user.id,
                workspace: invitation.workspace
            })

            if (existingMember) {
                return res.status(409).json({
                    message: 'Ya existe una membresía para este workspace'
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

        return res.status(200).json({
            message: response === 'accepted'
                ? 'Invitación aceptada correctamente'
                : 'Invitación rechazada correctamente'
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Error al responder la invitación',
            error: error.message
        })
    }
}

// Aceptar una invitación recibida por email
export const acceptEmailInvitation = async (req, res) => {
    try {
        const { token } = req.body

        if (!token) {
            return res.status(400).json({
                message: 'Falta el token de invitación'
            })
        }

        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex')

        const invitation = await Invitation.findOne({
            tokenHash,
            type: 'email',
            status: 'pending',
            expiresAt: { $gt: new Date() }
        })

        if (!invitation) {
            return res.status(404).json({
                message: 'La invitación no existe, venció o ya fue respondida'
            })
        }

        const user = await User.findById(req.user.id)

        if (!user || user.email.toLowerCase() !== invitation.email) {
            return res.status(403).json({
                message: 'Iniciá sesión con el email al que se envió la invitación'
            })
        }

        if (!user.isEmailVerified) {
            return res.status(403).json({
                message: 'Primero tenés que verificar tu correo electrónico'
            })
        }

        const existingMember = await Member.findOne({
            user: user._id,
            workspace: invitation.workspace
        })

        if (existingMember) {
            return res.status(409).json({
                message: 'Ya existe una membresía para este workspace'
            })
        }

        await Member.create({
            user: user._id,
            workspace: invitation.workspace,
            role: 'member',
            status: 'active'
        })

        invitation.status = 'accepted'
        await invitation.save()

        return res.status(200).json({
            message: 'Te uniste al workspace correctamente'
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Error al aceptar la invitación',
            error: error.message
        })
    }
}

