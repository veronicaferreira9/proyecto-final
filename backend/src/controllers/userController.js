
import User from '../models/User.js'
import Workspace from '../models/Workspace.js'
import Channel from '../models/Channel.js'
import Message from '../models/Message.js'
import Invitation from '../models/Invitation.js'
import Member from '../models/Member.js'

// READ: Obtener el perfil del usuario autenticado
export const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select('name email avatar isEmailVerified createdAt updatedAt')

        if (!user) {
            return res.status(404).json({
                message: 'Usuario no encontrado.'
            })
        }

        return res.status(200).json({ user })
    } catch (error) {
        return res.status(500).json({
            message: 'Error al obtener el perfil.',
            error: error.message
        })
    }
}

// UPDATE: Actualizar el perfil del usuario autenticado
export const updateMyProfile = async (req, res) => {
    try {
        const { name, avatar } = req.body

        if (name === undefined && avatar === undefined) {
            return res.status(400).json({
                message: 'Ingresá al menos un dato para actualizar.'
            })
        }

        const updates = {}

        if (name !== undefined) {
            updates.name = name
        }

        if (avatar !== undefined) {
            updates.avatar = avatar
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        ).select('name email avatar isEmailVerified createdAt updatedAt')

        if (!user) {
            return res.status(404).json({
                message: 'Usuario no encontrado.'
            })
        }

        return res.status(200).json({
            message: 'Perfil actualizado correctamente.',
            user
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Error al actualizar el perfil.',
            error: error.message
        })
    }
}

// DELETE: Eliminar la cuenta del usuario autenticado
export const deleteMyAccount = async (req, res) => {
    try {
        const userId = req.user.id

        const [
            workspaces,
            channels,
            messages,
            invitationsSent,
            invitationsReceived,
            memberships
        ] = await Promise.all([
            Workspace.countDocuments({ createdBy: userId }),
            Channel.countDocuments({ createdBy: userId }),
            Message.countDocuments({ author: userId }),
            Invitation.countDocuments({ invitedBy: userId }),
            Invitation.countDocuments({ invitedUser: userId }),
            Member.countDocuments({ user: userId })
        ])

        const hasRelations =
            workspaces > 0 ||
            channels > 0 ||
            messages > 0 ||
            invitationsSent > 0 ||
            invitationsReceived > 0 ||
            memberships > 0

        if (hasRelations) {
            return res.status(409).json({
                message: 'No se puede eliminar la cuenta porque tiene registros vinculados a Slack.',
                relations: {
                    workspaces,
                    channels,
                    messages,
                    invitationsSent,
                    invitationsReceived,
                    memberships
                }
            })
        }

        const user = await User.findByIdAndDelete(userId)

        if (!user) {
            return res.status(404).json({
                message: 'Usuario no encontrado.'
            })
        }

        return res.status(200).json({
            message: 'Cuenta eliminada correctamente.'
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Error al eliminar la cuenta.',
            error: error.message
        })
    }
}
