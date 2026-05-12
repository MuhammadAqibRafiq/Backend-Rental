const mongoose = require('mongoose');

const homeSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Owner is required'],
        index: true,
    },
    name: {
        type: String,
        required: [true, 'Home name is required'],
        trim: true,
    },
    address: {
        type: String,
        trim: true,
    },
}, { timestamps: true });

const HomeModel = mongoose.model('Home', homeSchema);

module.exports = HomeModel;
