const mongoose = require('mongoose');

/**
 * CropTemplate — caches AI-generated module content per crop name.
 * Once generated, any farmer requesting the same crop gets this cached data
 * instead of calling Gemini again. Saves API quota and dramatically speeds up load.
 */


const templateModuleSchema = new mongoose.Schema({
    moduleNumber: { type: Number, required: true },
    title: { type: String, required: true },
    objective: { type: String },
    duration: { type: String },
    description: { type: String },
    materials: [{ type: String }],
    wateringInstructions: { type: String },
    soilInstructions: { type: String },
    commonMistakes: [{ type: String }],
    youtubeLinks: [templateYoutubeSchema],
    tasks: [templateTaskSchema], // Only task id + description (no user-specific state)
});

const cropTemplateSchema = new mongoose.Schema(
    {
        cropName: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        modules: [templateModuleSchema],
        generatedBy: { type: String }, // firebaseUID of the first farmer who triggered generation
    },
    { timestamps: true }
);

module.exports = mongoose.model('CropTemplate', cropTemplateSchema);
