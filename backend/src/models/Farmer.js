const mongoose = require('mongoose');

const farmerSchema = new mongoose.Schema(
    {
        firebaseUID: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        farmDetails: {
            landArea: { type: String },
            cropTypes: [{ type: String }],
            irrigationType: { type: String },
            yearsOfExperience: { type: Number },
        },
        isProfileComplete: {
            type: Boolean,
            default: false,
        },
        profileCompletedAt: {
            type: Date,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Farmer', farmerSchema);
