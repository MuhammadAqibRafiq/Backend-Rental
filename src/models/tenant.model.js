const mongoose = require('mongoose');

const chargeSchema = new mongoose.Schema({
    label: {
        type: String,
        required: [true, 'Charge label is required'],
        trim: true,
    },
    chargeType: {
        type: String,
        enum: ['fixed', 'variable'],
        required: [true, 'Charge type is required'],
    },
    amount: {
        type: Number,
        default: 0,
        min: [0, 'Amount cannot be negative'],
    },
}, { _id: false });

const tenantSchema = new mongoose.Schema({
    home: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Home',
        required: [true, 'Home is required'],
        index: true,
    },
    name: {
        type: String,
        required: [true, 'Tenant name is required'],
        trim: true,
    },
    phone: {
        type: String,
        trim: true,
    },
    unit: {
        type: String,
        trim: true,
    },
    charges: {
        type: [chargeSchema],
        default: [],
    },
    active: {
        type: Boolean,
        default: true,
    },
}, { timestamps: true });

const TenantModel = mongoose.model('Tenant', tenantSchema);

module.exports = TenantModel;
