
import User from '../models/User.js'
import Notification from '../models/Notification.js'
import Invitation from '../models/Invitation.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import {
    createNotification,
    hashActionToken
} from '../services/notification.service.js'

// Registrar usuario.
export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Todos los campos son obligatorios.'
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        const existingUser = await User.findOne({
            email: normalizedEmail
        })

        if (existingUser) {
            return res.status(409).json({
                message: 'El correo electrónico ya está registrado.'
            })
        }

        const passwordHash = await bcrypt.hash(password, 10)

        const user = await User.create({
            name,
            email: normalizedEmail,
            passwordHash,
            isEmailVerified: false
        })

        // Buscar invitaciones pendientes dirigidas a este email.
        const pendingInvitations = await Invitation.find({
            email: normalizedEmail,
            type: 'email',
            status: 'pending',
            expiresAt: { $gt: new Date() }
        })

        // Asociar las invitaciones a la nueva cuenta y generar notificaciones.
        for (const invitation of pendingInvitations) {
            invitation.invitedUser = user._id
            await invitation.save()

            const existingNotification = await Notification.findOne({
                recipient: user._id,
                relatedInvitation: invitation._id,
                type: 'invitation',
                isCompleted: false
            })

            if (!existingNotification) {
                await createNotification({
                    recipient: user._id,
                    type: 'invitation',
                    title: 'Nueva invitación',
                    message: 'Tenés una invitación pendiente para unirte a un workspace.',
                    relatedInvitation: invitation._id
                })
            }
        }

        // Crear notificación para verificar la cuenta.
        const { notification, token } = await createNotification({
            recipient: user._id,
            type: 'email_verification',
            title: 'Verificá tu cuenta',
            message: 'Tu cuenta fue creada. Verificá tu correo para poder iniciar sesión.',
            expiresAt: new Date(Date.now() + 60 * 60 * 1000),
            requiresActionToken: true
        })

        return res.status(201).json({
            message: 'Cuenta creada. Tenés una notificación pendiente para verificarla.',
            actionToken: token,
            notificationId: notification._id
        })
    } catch (error) {
        console.error('Error al registrar usuario:', error.message)

        return res.status(500).json({
            message: 'No se pudo completar el registro.'
        })
    }
}

// Generar una nueva notificación de verificación.
export const resendVerificationEmail = async (req, res) => {
    try {
        const { email } = req.body

        if (!email) {
            return res.status(400).json({
                message: 'Ingresá tu correo electrónico.'
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        const user = await User.findOne({
            email: normalizedEmail
        })

        if (!user || user.isEmailVerified) {
            return res.status(200).json({
                message: 'Si existe una cuenta pendiente de verificación, habrá una nueva notificación.'
            })
        }

        await Notification.updateMany(
            {
                recipient: user._id,
                type: 'email_verification',
                isCompleted: false
            },
            {
                isCompleted: true
            }
        )

        const { notification, token } = await createNotification({
            recipient: user._id,
            type: 'email_verification',
            title: 'Verificá tu cuenta',
            message: 'Tenés una nueva solicitud para verificar tu correo electrónico.',
            expiresAt: new Date(Date.now() + 60 * 60 * 1000),
            requiresActionToken: true
        })

        return res.status(200).json({
            message: 'Se generó una nueva notificación de verificación.',
            actionToken: token,
            notificationId: notification._id
        })
    } catch (error) {
        console.error('Error al reenviar verificación:', error.message)

        return res.status(500).json({
            message: 'No se pudo procesar la solicitud.'
        })
    }
}

// Verificar correo electrónico mediante el token de la notificación.
export const verifyEmail = async (req, res) => {
    try {
        const { token } = req.params

        if (!token) {
            return res.status(400).json({
                message: 'Falta el acceso a la notificación.'
            })
        }

        const tokenHash = hashActionToken(token)

        const notification = await Notification.findOne({
            actionTokenHash: tokenHash,
            type: 'email_verification',
            isCompleted: false,
            expiresAt: { $gt: new Date() }
        })

        if (!notification) {
            return res.status(400).json({
                message: 'La verificación es inválida, venció o ya fue utilizada.'
            })
        }

        const user = await User.findById(notification.recipient)

        if (!user) {
            return res.status(404).json({
                message: 'No se encontró el usuario asociado.'
            })
        }

        user.isEmailVerified = true
        user.emailVerificationTokenHash = null
        user.emailVerificationExpires = null

        await user.save()

        notification.isCompleted = true
        await notification.save()

        return res.status(200).json({
            message: 'Correo electrónico verificado correctamente.'
        })
    } catch (error) {
        console.error('Error al verificar correo:', error.message)

        return res.status(500).json({
            message: 'No se pudo verificar el correo electrónico.'
        })
    }
}

// Iniciar sesión.
export const login = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email y contraseña son obligatorios.'
            })
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select('+passwordHash')

        if (!user) {
            return res.status(401).json({
                message: 'Credenciales incorrectas.'
            })
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.passwordHash
        )

        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Credenciales incorrectas.'
            })
        }

        if (!user.isEmailVerified) {
            return res.status(403).json({
                message: 'Primero tenés que verificar tu correo electrónico.'
            })
        }

        const token = jwt.sign(
            {
                id: user._id,
                tokenVersion: user.tokenVersion
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        )

        return res.status(200).json({
            message: 'Inicio de sesión exitoso.',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        })
    } catch (error) {
        console.error('Error al iniciar sesión:', error.message)

        return res.status(500).json({
            message: 'Error al iniciar sesión.'
        })
    }
}

// Solicitar recuperación de contraseña.
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body

        if (!email) {
            return res.status(400).json({
                message: 'Ingresá tu correo electrónico.'
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        const user = await User.findOne({
            email: normalizedEmail,
            isEmailVerified: true
        })

        if (!user) {
            return res.status(200).json({
                message: 'Si el correo corresponde a una cuenta verificada, habrá instrucciones para recuperar tu contraseña.'
            })
        }

        await Notification.updateMany(
            {
                recipient: user._id,
                type: 'password_reset',
                isCompleted: false
            },
            {
                isCompleted: true
            }
        )

        const { notification, token } = await createNotification({
            recipient: user._id,
            type: 'password_reset',
            title: 'Recuperación de contraseña',
            message: 'Recibimos una solicitud para restablecer tu contraseña. Podés continuar desde esta notificación.',
            expiresAt: new Date(Date.now() + 60 * 60 * 1000),
            requiresActionToken: true
        })

        return res.status(200).json({
            message: 'Se generó una notificación para recuperar tu contraseña.',
            actionToken: token,
            notificationId: notification._id
        })
    } catch (error) {
        console.error('Error al solicitar recuperación:', error.message)

        return res.status(500).json({
            message: 'No se pudo procesar la solicitud.'
        })
    }
}

// Restablecer contraseña mediante el token de la notificación.
export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params
        const { password } = req.body

        if (!password) {
            return res.status(400).json({
                message: 'Ingresá tu nueva contraseña.'
            })
        }

        if (!token) {
            return res.status(400).json({
                message: 'Falta el acceso a la notificación.'
            })
        }

        const tokenHash = hashActionToken(token)

        const notification = await Notification.findOne({
            actionTokenHash: tokenHash,
            type: 'password_reset',
            isCompleted: false,
            expiresAt: { $gt: new Date() }
        })

        if (!notification) {
            return res.status(400).json({
                message: 'La recuperación es inválida, venció o ya fue utilizada.'
            })
        }

        const user = await User.findById(notification.recipient)

        if (!user) {
            return res.status(404).json({
                message: 'No se encontró el usuario asociado.'
            })
        }

        user.passwordHash = await bcrypt.hash(password, 10)
        user.passwordResetTokenHash = null
        user.passwordResetExpires = null
        user.tokenVersion += 1

        await user.save()

        await Notification.updateMany(
            {
                recipient: user._id,
                type: 'password_reset',
                isCompleted: false
            },
            {
                isCompleted: true
            }
        )

        return res.status(200).json({
            message: 'Tu contraseña fue restablecida correctamente.'
        })
    } catch (error) {
        console.error('Error al restablecer contraseña:', error.message)

        return res.status(500).json({
            message: 'No se pudo restablecer la contraseña.'
        })
    }
}

