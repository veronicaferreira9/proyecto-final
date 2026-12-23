import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema({
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    type: {
        type: String,
        enum: [
            'email_verification',
            'password_reset',
            'invitation'
        ],
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    message: {
        type: String,
        required: true,
        trim: true
    },

    relatedInvitation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Invitation',
        default: null
    },

    actionTokenHash: {
        type: String,
        default: null,
        select: false
    },

    expiresAt: {
        type: Date,
        default: null
    },

    isRead: {
        type: Boolean,
        default: false
    },

    isCompleted: {
        type: Boolean,
        default: false
    }

}, { timestamps: true })

notificationSchema.index({ recipient: 1, createdAt: -1 })
notificationSchema.index({ actionTokenHash: 1 })

const Notification = mongoose.model('Notification', notificationSchema)

export default Notification
