import mongoose from 'mongoose'

const memberSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    workspace: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true
    },
    role: {
        type: String,
        enum: ['owner', 'admin', 'member'],
        default: 'member'
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    }
}, {
    timestamps: true
})

// Evita que un usuario tenga dos membresías en el mismo workspace.
memberSchema.index({ user: 1, workspace: 1 }, { unique: true })

const Member = mongoose.model('Member', memberSchema)

export default Member