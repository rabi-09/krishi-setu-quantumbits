const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const certificateSchema = new mongoose.Schema(
    {
        farmerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Farmer',
            required: true,
        },
        cropProgressId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'CropProgress',
            required: true,
        },
        firebaseUID: {
            type: String,
            required: true,
        },
        farmerName: {
            type: String,
            required: true,
        },
        cropName: {
            type: String,
            required: true,
        },
        certificateId: {
            type: String,
            unique: true,
            default: () => `KS-${uuidv4().split('-')[0].toUpperCase()}-${Date.now()}`,
        },
        modulesCompleted: {
            type: Number,
            required: true,
        },
        issuedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Certificate', certificateSchema);
