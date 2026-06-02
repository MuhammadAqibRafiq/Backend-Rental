const mongoose = require('mongoose');

const statementConfigSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true,
        index: true,
    },
    autoSend: {
        type: Boolean,
        default: false,
    },
    dayOfMonth: {
        type: Number,
        min: 1,
        max: 28,
        default: 1,
    },
    sendToEmail: {
        type: String,
        trim: true,
        lowercase: true,
        default: null,
    },
    statementMonth: {
        type: String,
        enum: ['current', 'previous'],
        default: 'previous',
    },
}, { timestamps: true });

module.exports = mongoose.model('StatementConfig', statementConfigSchema);
