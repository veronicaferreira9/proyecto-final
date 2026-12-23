import crypto from 'node:crypto'
import Notification from '../models/Notification.js'

// Generar un acceso temporal aleatorio y guardar solamente su hash.
export const generateActionToken = () => {
    const token = crypto.randomBytes(32).toString('hex')

    const tokenHash = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex')

    return { token, tokenHash }
}

// Crear una notificación en MongoDB.
export const createNotification = async ({
    recipient,
    type,
    title,
    message,
    relatedInvitation = null,
    expiresAt = null,
    requiresActionToken = false
}) => {
    let token = null
    let tokenHash = null

    if (requiresActionToken) {
        const generated = generateActionToken()
        token = generated.token
        tokenHash = generated.tokenHash
    }

    const notification = await Notification.create({
        recipient,
        type,
        title,
        message,
        relatedInvitation,
        actionTokenHash: tokenHash,
        expiresAt
    })

    return {
        notification,
        token
    }
}

// Obtener el hash de un token recibido.
export const hashActionToken = (token) => {
    return crypto
        .createHash('sha256')
        .update(token)
        .digest('hex')
}
