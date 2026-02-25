const CropProgress = require('../models/CropProgress');
const CropTemplate = require('../models/CropTemplate');
const Certificate = require('../models/Certificate');
const { generateCropModules } = require('../utils/gemini');

/**
 * Clone a CropTemplate's modules into a fresh CropProgress format.
 * Resets all user-specific state (tasks completed, proof, status).
 */
function cloneModulesFromTemplate(templateModules) {
    return templateModules.map((mod, index) => ({
        moduleNumber: mod.moduleNumber,
        title: mod.title,
        objective: mod.objective,
        duration: mod.duration,
        description: mod.description,
        materials: [...(mod.materials || [])],
        wateringInstructions: mod.wateringInstructions,
        soilInstructions: mod.soilInstructions,
        commonMistakes: [...(mod.commonMistakes || [])],
        youtubeLinks: (mod.youtubeLinks || []).map(y => ({ title: y.title, url: y.url })),
        tasks: (mod.tasks || []).map(t => ({
            id: t.id,
            description: t.description,
            completed: false,
            completedAt: null,
        })),
        status: index === 0 ? 'unlocked' : 'locked',
        proof: null,
        proofPublicId: null,
        proofType: null,
        proofStatus: 'none',
        completedAt: null,
    }));
}

// POST /crop/generate
const generateModules = async (req, res) => {
    try {
        const { cropName } = req.body;
        const farmer = req.farmer;

        if (!cropName) {
            return res.status(400).json({ success: false, message: 'Crop name is required' });
        }

        const normalizedCrop = cropName.trim().toLowerCase();

        // --- ONE ACTIVE CROP AT A TIME CHECK ---
        // A farmer cannot start a new crop while they have an in-progress (not completed, not cancelled) one.
        const activeCrop = await CropProgress.findOne({
            farmerId: farmer._id,
            isCompleted: false,
            isCancelled: { $ne: true },
        });

        if (activeCrop) {
            return res.status(409).json({
                success: false,
                message: `You have an active crop (${activeCrop.cropName}) in progress. Complete or cancel it before starting a new one.`,
                activeCropId: activeCrop._id,
                activeCropName: activeCrop.cropName,
            });
        }

        const template = await CropTemplate.findOne({ cropName: normalizedCrop });

        let modules;
        if (template) {
            console.log(`✅ Cache hit! Using DB template for: ${cropName}`);
            modules = cloneModulesFromTemplate(template.modules);
        } else {
            console.log(`🌱 No cache found. Calling Gemini for: ${cropName}`);
            modules = await generateCropModules(cropName);

            // Save to DB cache for future use
            try {
                await CropTemplate.create({
                    cropName: normalizedCrop,
                    modules: modules.map(m => ({
                        moduleNumber: m.moduleNumber,
                        title: m.title,
                        objective: m.objective,
                        duration: m.duration,
                        description: m.description,
                        materials: m.materials,
                        wateringInstructions: m.wateringInstructions,
                        soilInstructions: m.soilInstructions,
                        commonMistakes: m.commonMistakes,
                        youtubeLinks: m.youtubeLinks,
                        tasks: m.tasks.map(t => ({ id: t.id, description: t.description })),
                    })),
                    generatedBy: farmer.firebaseUID,
                });
                console.log(`💾 Saved template to DB for: ${cropName}`);
            } catch (saveErr) {
                // Ignore duplicate key errors (race condition)
                if (saveErr.code !== 11000) console.warn('Template save warning:', saveErr.message);
            }
        }

        // Always create a fresh CropProgress for this farmer + crop enrollment
        const cropProgress = await CropProgress.create({
            farmerId: farmer._id,
            firebaseUID: farmer.firebaseUID,
            cropName: cropName.trim(),
            currentModule: 1,
            totalModules: modules.length,
            modules,
        });

        return res.status(201).json({
            success: true,
            message: `${modules.length} modules generated for ${cropName}`,
            cropProgress,
        });
    } catch (error) {
        console.error('GenerateModules error:', error.message);
        return res.status(500).json({ success: false, message: 'Module generation failed', error: error.message });
    }
};

// GET /crop/modules?cropProgressId=xxx
const getModules = async (req, res) => {
    try {
        const farmer = req.farmer;
        const { cropProgressId } = req.query;

        let query = { farmerId: farmer._id };
        if (cropProgressId) query._id = cropProgressId;

        const cropProgresses = await CropProgress.find(query).sort({ createdAt: -1 });

        return res.json({
            success: true,
            cropProgresses,
        });
    } catch (error) {
        console.error('GetModules error:', error.message);
        return res.status(500).json({ success: false, message: 'Failed to fetch modules', error: error.message });
    }
};

// GET /certificate/download/:cropProgressId
const downloadCertificate = async (req, res) => {
    try {
        const farmer = req.farmer;
        const { cropProgressId } = req.params;

        const cropProgress = await CropProgress.findOne({
            _id: cropProgressId,
            farmerId: farmer._id,
        });

        if (!cropProgress) {
            return res.status(404).json({ success: false, message: 'Crop progress not found' });
        }

        if (!cropProgress.isCompleted) {
            return res.status(400).json({ success: false, message: 'Course not yet completed' });
        }

        let certificate = await Certificate.findOne({ cropProgressId });
        if (!certificate) {
            certificate = await Certificate.create({
                farmerId: farmer._id,
                cropProgressId,
                firebaseUID: farmer.firebaseUID,
                farmerName: farmer.name,
                cropName: cropProgress.cropName,
                modulesCompleted: cropProgress.modules.length,
                issuedAt: cropProgress.completedAt || new Date(),
            });
        }

        const { generateCertificatePDF } = require('../utils/pdfGenerator');
        const pdfBuffer = await generateCertificatePDF(farmer, cropProgress, certificate);

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
            'Content-Disposition',
            `attachment; filename="KrishiSetu_Certificate_${farmer.name.replace(/\s/g, '_')}_${cropProgress.cropName}.pdf"`
        );
        res.send(pdfBuffer);
    } catch (error) {
        console.error('DownloadCertificate error:', error.message);
        return res.status(500).json({ success: false, message: 'Certificate generation failed', error: error.message });
    }
};

// PATCH /crop/:cropProgressId/cancel
const cancelCrop = async (req, res) => {
    try {
        const farmer = req.farmer;
        const { cropProgressId } = req.params;

        const cropProgress = await CropProgress.findOne({
            _id: cropProgressId,
            farmerId: farmer._id,
        });

        if (!cropProgress) {
            return res.status(404).json({ success: false, message: 'Crop not found' });
        }

        if (cropProgress.isCompleted) {
            return res.status(400).json({ success: false, message: 'Cannot cancel a completed crop' });
        }

        if (cropProgress.isCancelled) {
            return res.status(400).json({ success: false, message: 'Crop is already cancelled' });
        }

        cropProgress.isCancelled = true;
        cropProgress.cancelledAt = new Date();
        await cropProgress.save();

        return res.json({
            success: true,
            message: `${cropProgress.cropName} learning cancelled.`,
            cropProgress,
        });
    } catch (error) {
        console.error('CancelCrop error:', error.message);
        return res.status(500).json({ success: false, message: 'Cancel failed', error: error.message });
    }
};

module.exports = { generateModules, getModules, downloadCertificate, cancelCrop };

