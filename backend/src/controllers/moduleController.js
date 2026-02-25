const CropProgress = require('../models/CropProgress');
const cloudinary = require('../config/cloudinary');
const multer = require('multer');
const streamifier = require('streamifier');

// Setup multer for in-memory storage
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
    fileFilter: (req, file, cb) => {
        const allowed = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'video/mp4', 'video/quicktime', 'video/avi'];
        if (allowed.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only image (jpeg, png, jpg, webp) and video (mp4, mov, avi) files are allowed'));
        }
    },
});

// POST /module/complete
const completeModule = async (req, res) => {
    try {
        const { cropProgressId, moduleNumber, taskId } = req.body;
        const farmer = req.farmer;

        if (!cropProgressId || !moduleNumber) {
            return res.status(400).json({ success: false, message: 'cropProgressId and moduleNumber are required' });
        }

        const cropProgress = await CropProgress.findOne({
            _id: cropProgressId,
            farmerId: farmer._id,
        });

        if (!cropProgress) {
            return res.status(404).json({ success: false, message: 'Crop progress not found' });
        }

        const moduleIndex = cropProgress.modules.findIndex((m) => m.moduleNumber === Number(moduleNumber));
        if (moduleIndex === -1) {
            return res.status(404).json({ success: false, message: 'Module not found' });
        }

        const module = cropProgress.modules[moduleIndex];

        if (module.status === 'locked') {
            return res.status(403).json({ success: false, message: 'Module is locked' });
        }

        // Check a specific task (immutable once checked)
        if (taskId) {
            const taskIndex = module.tasks.findIndex((t) => t.id === taskId);
            if (taskIndex === -1) {
                return res.status(404).json({ success: false, message: 'Task not found' });
            }
            if (module.tasks[taskIndex].completed) {
                return res.status(400).json({ success: false, message: 'Task already completed – cannot be modified' });
            }
            module.tasks[taskIndex].completed = true;
            module.tasks[taskIndex].completedAt = new Date();
        }

        await cropProgress.save();

        return res.json({
            success: true,
            message: taskId ? 'Task marked complete' : 'Module updated',
            module: cropProgress.modules[moduleIndex],
        });
    } catch (error) {
        console.error('CompleteModule error:', error.message);
        return res.status(500).json({ success: false, message: 'Failed to update module', error: error.message });
    }
};

// POST /module/upload-proof  (uses multer middleware externally)
const uploadProof = async (req, res) => {
    try {
        const { cropProgressId, moduleNumber } = req.body;
        const farmer = req.farmer;

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        if (!cropProgressId || !moduleNumber) {
            return res.status(400).json({ success: false, message: 'cropProgressId and moduleNumber are required' });
        }

        const cropProgress = await CropProgress.findOne({
            _id: cropProgressId,
            farmerId: farmer._id,
        });

        if (!cropProgress) {
            return res.status(404).json({ success: false, message: 'Crop progress not found' });
        }

        const moduleIndex = cropProgress.modules.findIndex((m) => m.moduleNumber === Number(moduleNumber));
        if (moduleIndex === -1) {
            return res.status(404).json({ success: false, message: 'Module not found' });
        }

        const module = cropProgress.modules[moduleIndex];

        // All tasks must be completed before uploading proof
        const allTasksDone = module.tasks.every((t) => t.completed);
        if (!allTasksDone) {
            return res.status(400).json({ success: false, message: 'Complete all tasks before uploading proof' });
        }

        // Upload to Cloudinary
        const isVideo = req.file.mimetype.startsWith('video/');
        const resourceType = isVideo ? 'video' : 'image';

        const uploadResult = await new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: `krishisetu/${farmer.firebaseUID}/${cropProgress.cropName}/module_${moduleNumber}`,
                    resource_type: resourceType,
                    public_id: `proof_${Date.now()}`,
                },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            );
            streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
        });

        // Update module
        module.proof = uploadResult.secure_url;
        module.proofPublicId = uploadResult.public_id;
        module.proofType = isVideo ? 'video' : 'image';
        module.proofStatus = 'pending';
        module.status = 'completed';
        module.completedAt = new Date();

        // Unlock next module
        const nextModuleIndex = moduleIndex + 1;
        if (nextModuleIndex < cropProgress.modules.length) {
            cropProgress.modules[nextModuleIndex].status = 'unlocked';
            cropProgress.currentModule = cropProgress.modules[nextModuleIndex].moduleNumber;
        } else {
            // All modules completed!
            cropProgress.isCompleted = true;
            cropProgress.completedAt = new Date();
        }

        await cropProgress.save();

        return res.json({
            success: true,
            message: 'Proof uploaded successfully. Module marked complete.',
            proofUrl: uploadResult.secure_url,
            isAllCompleted: cropProgress.isCompleted,
            module: cropProgress.modules[moduleIndex],
        });
    } catch (error) {
        console.error('UploadProof error:', error.message);
        return res.status(500).json({ success: false, message: 'Proof upload failed', error: error.message });
    }
};

module.exports = { completeModule, uploadProof, upload };
