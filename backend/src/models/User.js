
import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    passwordHash: {
        type: String,
        required: true,
        select: false
    },
    avatar: {
        type: String,
        default: null
    },

    // Verificación de correo electrónico
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    emailVerificationTokenHash: {
        type: String,
        default: null,
        select: false
    },
    emailVerificationExpires: {
        type: Date,
        default: null,
        select: false
    },

    // Recuperación de contraseña
    passwordResetTokenHash: {
        type: String,
        default: null,
        select: false
    },
    passwordResetExpires: {
        type: Date,
        default: null,
        select: false
    },

    // Control de sesiones
    tokenVersion: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
})

const User = mongoose.model('User', userSchema)

export default User

