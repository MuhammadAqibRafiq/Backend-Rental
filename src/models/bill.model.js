const mongoose = require('mongoose');

const billChargeSchema = new mongoose.Schema({
    label: {
        type: String,
        required: true,
        trim: true,
    },
    amount: {
        type: Number,
        required: true,
        min: [0, 'Amount cannot be negative'],
    },
}, { _id: false });

const billSchema = new mongoose.Schema({
    home: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Home',
        required: true,
        index: true,
    },
    tenant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tenant',
        required: true,
        index: true,
    },
    month: {
        type: String,
        required: [true, 'Month is required'],
        match: [/^\d{4}-(0[1-9]|1[0-2])$/, 'Month format must be YYYY-MM'],
    },
    charges: {
        type: [billChargeSchema],
        default: [],
    },
    totalAmount: {
        type: Number,
        default: 0,
    },
    previousBalance: {
        type: Number,
        default: 0,
    },
    totalDue: {
        type: Number,
        default: 0,
    },
    amountReceived: {
        type: Number,
        default: 0,
    },
    remainingBalance: {
        type: Number,
        default: 0,
    },
    status: {
        type: String,
        enum: ['unpaid', 'paid'],
        default: 'unpaid',
    },
}, { timestamps: true });

const BillModel = mongoose.model('Bill', billSchema);

module.exports = BillModel;
