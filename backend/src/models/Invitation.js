import mongoose from 'mongoose'

const invitationSchema = new mongoose.Schema({
    workspace: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true
    },
    invitedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['email', 'internal'],
        required: true
    },
    email: {
        type: String,
        lowercase: true,
        trim: true,
        required: function () {
            return this.type === 'email'
        },
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    invitedUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
        required: function () {
            return this.type === 'internal'
        }
    },
    tokenHash: {
        type: String,
        default: null,
        select: false,
        required: function () {
            return this.type === 'email'
        }
    },
    expiresAt: {
        type: Date,
        default: null,
        required: function () {
            return this.type === 'email'
        }
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected', 'expired'],
        default: 'pending'
    }
}, {
    timestamps: true
})

const Invitation = mongoose.model('Invitation', invitationSchema)

export default Invitation
