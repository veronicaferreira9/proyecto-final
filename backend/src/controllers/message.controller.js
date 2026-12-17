
import Message from '../models/Message.js'
import Channel from '../models/Channel.js'
import Member from '../models/Member.js'

// Verificar que el usuario sea miembro activo
// del workspace y que el canal esté activo
const checkChannelAccess = async (userId, workspaceId, channelId) => {
    const membership = await Member.findOne({
        user: userId,
        workspace: workspaceId,
        status: 'active'
    })

    if (!membership) {
        return {
            error: 'No tenés acceso a este workspace',
            status: 403
        }
    }

    const channel = await Channel.findOne({
        _id: channelId,
        workspace: workspaceId,
        isArchived: false
    })

    if (!channel) {
        return {
            error: 'Canal no encontrado o archivado',
            status: 404
        }
    }

    return { membership, channel }
}

// Obtener mensajes de un canal
export const getChannelMessages = async (req, res) => {
    try {
        const { workspaceId, channelId } = req.params

        const access = await checkChannelAccess(
            req.user.id,
            workspaceId,
            channelId
        )

        if (access.error) {
            return res.status(access.status).json({
                message: access.error
            })
        }

        const messages = await Message.find({
            channel: channelId
        })
            .populate('author', 'name avatar')
            .sort({ createdAt: 1 })

        res.status(200).json({
            messages
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener los mensajes'
        })
    }
}

// Enviar un mensaje
export const createMessage = async (req, res) => {
    try {
        const { workspaceId, channelId } = req.params
        const { content } = req.body

        const access = await checkChannelAccess(
            req.user.id,
            workspaceId,
            channelId
        )

        if (access.error) {
            return res.status(access.status).json({
                message: access.error
            })
        }

        const message = await Message.create({
            content,
            channel: channelId,
            author: req.user.id
        })

        await message.populate('author', 'name avatar')

        res.status(201).json({
            message: 'Mensaje enviado correctamente',
            data: message
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error al enviar el mensaje',
            error: error.message
        })
    }
}

// Editar un mensaje propio o ajeno según el rol
export const updateMessage = async (req, res) => {
    try {
        const { workspaceId, channelId, messageId } = req.params
        const { content } = req.body

        const access = await checkChannelAccess(
            req.user.id,
            workspaceId,
            channelId
        )

        if (access.error) {
            return res.status(access.status).json({
                message: access.error
            })
        }

        const message = await Message.findOne({
            _id: messageId,
            channel: channelId
        })

        if (!message) {
            return res.status(404).json({
                message: 'Mensaje no encontrado'
            })
        }

        const isAuthor =
            message.author.toString() === req.user.id.toString()

        const canEditOthers =
            ['owner', 'admin'].includes(access.membership.role)

        if (!isAuthor && !canEditOthers) {
            return res.status(403).json({
                message: 'No tenés permisos para editar este mensaje'
            })
        }

        message.content = content
        await message.save()
        await message.populate('author', 'name avatar')

        res.status(200).json({
            message: 'Mensaje actualizado correctamente',
            data: message
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error al editar el mensaje',
            error: error.message
        })
    }
}

// Eliminar un mensaje propio o ajeno según el rol
export const deleteMessage = async (req, res) => {
    try {
        const { workspaceId, channelId, messageId } = req.params

        const access = await checkChannelAccess(
            req.user.id,
            workspaceId,
            channelId
        )

        if (access.error) {
            return res.status(access.status).json({
                message: access.error
            })
        }

        const message = await Message.findOne({
            _id: messageId,
            channel: channelId
        })

        if (!message) {
            return res.status(404).json({
                message: 'Mensaje no encontrado'
            })
        }

        const isAuthor =
            message.author.toString() === req.user.id.toString()

        const canDeleteOthers =
            ['owner', 'admin'].includes(access.membership.role)

        if (!isAuthor && !canDeleteOthers) {
            return res.status(403).json({
                message: 'No tenés permisos para eliminar este mensaje'
            })
        }

        await Message.findByIdAndDelete(messageId)

        res.status(200).json({
            message: 'Mensaje eliminado correctamente'
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error al eliminar el mensaje'
        })
    }
}
