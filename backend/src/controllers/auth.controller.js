
import User from '../models/User.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'node:crypto'
import { sendEmail } from '../services/email.service.js'

// Generar un token aleatorio y guardar solamente su hash
const generateToken = () => {
    const token = crypto.randomBytes(32).toString('hex')
    const tokenHash = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex')

    return { token, tokenHash }
}

// Escapar texto para utilizarlo dentro del HTML del correo
const escapeHtml = (text) => {
    return String(text).replace(/[&<>"']/g, (character) => {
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

// Enviar correo de verificación
const sendVerificationEmail = async (user, token) => {
    const verificationUrl =
        `${process.env.FRONTEND_URL}/?verifyEmail=${token}`

    await sendEmail({
        to: user.email,
        subject: 'Verificá tu correo electrónico - Slack',
        text: `Hola ${user.name}. Para verificar tu correo, ingresá en: ${verificationUrl}`,
        html: `
            <h2>¡Hola ${escapeHtml(user.name)}!</h2>
            <p>Gracias por registrarte en Slack.</p>
            <p>Para verificar tu dirección de correo electrónico, hacé clic en el siguiente enlace:</p>
            <p>
                <a href="${verificationUrl}">
                    Verificar mi correo electrónico
                </a>
            </p>
            <p>Este enlace vence en una hora.</p>
            <p>Si no solicitaste esta cuenta, podés ignorar este mensaje.</p>
        `
    })
}

// Registrar usuario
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
        const { token, tokenHash } = generateToken()

        const user = await User.create({
            name,
            email: normalizedEmail,
            passwordHash,
            isEmailVerified: false,
            emailVerificationTokenHash: tokenHash,
            emailVerificationExpires: new Date(Date.now() + 60 * 60 * 1000)
        })

        await sendVerificationEmail(user, token)

        return res.status(201).json({
            message: 'Cuenta creada. Revisá tu correo para verificarla.'
        })
    } catch (error) {
        console.error('Error al registrar usuario:', error.message)

        return res.status(500).json({
            message: 'No se pudo completar el registro.'
        })
    }
}

// Reenviar correo de verificación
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
        }).select(
            '+emailVerificationTokenHash +emailVerificationExpires'
        )

        if (!user || user.isEmailVerified) {
            return res.status(200).json({
                message: 'Si existe una cuenta pendiente de verificación, recibirás un nuevo correo.'
            })
        }

        const { token, tokenHash } = generateToken()

        user.emailVerificationTokenHash = tokenHash
        user.emailVerificationExpires = new Date(Date.now() + 60 * 60 * 1000)

        await user.save()

        await sendVerificationEmail(user, token)

        return res.status(200).json({
            message: 'Si existe una cuenta pendiente de verificación, recibirás un nuevo correo.'
        })
    } catch (error) {
        console.error('Error al reenviar verificación:', error.message)

        return res.status(500).json({
            message: 'No se pudo procesar la solicitud.'
        })
    }
}

// Verificar correo electrónico
export const verifyEmail = async (req, res) => {
    try {
        const { token } = req.params

        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex')

        const user = await User.findOne({
            emailVerificationTokenHash: tokenHash,
            emailVerificationExpires: { $gt: new Date() }
        }).select('+emailVerificationTokenHash +emailVerificationExpires')

        if (!user) {
            return res.status(400).json({
                message: 'El enlace de verificación es inválido o expiró.'
            })
        }

        user.isEmailVerified = true
        user.emailVerificationTokenHash = null
        user.emailVerificationExpires = null

        await user.save()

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

// Iniciar sesión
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

// Solicitar recuperación de contraseña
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
                message: 'Si el correo corresponde a una cuenta verificada, recibirás instrucciones para recuperar tu contraseña.'
            })
        }

        const { token, tokenHash } = generateToken()

        user.passwordResetTokenHash = tokenHash
        user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000)

        await user.save()

        const resetUrl =
            `${process.env.FRONTEND_URL}/?resetPassword=${token}`

        await sendEmail({
            to: user.email,
            subject: 'Recuperación de contraseña - Slack',
            text: `Para restablecer tu contraseña, ingresá en: ${resetUrl}`,
            html: `
                <h2>Recuperación de contraseña</h2>
                <p>Recibimos una solicitud para restablecer tu contraseña.</p>
                <p>
                    <a href="${resetUrl}">
                        Restablecer mi contraseña
                    </a>
                </p>
                <p>Este enlace vence en una hora.</p>
                <p>Si no solicitaste este cambio, ignorá este correo.</p>
            `
        })

        return res.status(200).json({
            message: 'Si el correo corresponde a una cuenta verificada, recibirás instrucciones para recuperar tu contraseña.'
        })
    } catch (error) {
        console.error('Error al solicitar recuperación:', error.message)

        return res.status(500).json({
            message: 'No se pudo procesar la solicitud.'
        })
    }
}

// Restablecer contraseña
export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params
        const { password } = req.body

        if (!password) {
            return res.status(400).json({
                message: 'Ingresá tu nueva contraseña.'
            })
        }

        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex')

        const user = await User.findOne({
            passwordResetTokenHash: tokenHash,
            passwordResetExpires: { $gt: new Date() }
        }).select('+passwordResetTokenHash +passwordResetExpires')

        if (!user) {
            return res.status(400).json({
                message: 'El enlace de recuperación es inválido o expiró.'
            })
        }

        user.passwordHash = await bcrypt.hash(password, 10)
        user.passwordResetTokenHash = null
        user.passwordResetExpires = null
        user.tokenVersion += 1

        await user.save()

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
