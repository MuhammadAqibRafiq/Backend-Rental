const mongoose = require('mongoose');

const statementLogSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    month: {
        type: String,
        required: true,
    },
    sentTo: {
        type: String,
        required: true,
    },
    trigger: {
        type: String,
        enum: ['manual', 'auto'],
        default: 'manual',
    },
    status: {
        type: String,
        enum: ['success', 'failed'],
        default: 'success',
    },
    error: {
        type: String,
        default: null,
    },
}, { timestamps: true });

module.exports = mongoose.model('StatementLog', statementLogSchema);
