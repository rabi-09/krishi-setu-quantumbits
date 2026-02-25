const Farmer = require('../models/Farmer');
const CropProgress = require('../models/CropProgress');
const { encrypt } = require('../utils/crypto');

// POST /farmer/profile
const saveProfile = async (req, res) => {
    try {
        const { uid } = req.user;
        const {
            name,
            phone,
            aadhaar,
            address,
            state,
            district,
            landArea,
            cropTypes,
            irrigationType,
            yearsOfExperience,
        } = req.body;

        // Validate required fields (cropTypes is optional)
        if (!name || !phone || !aadhaar || !address || !state || !district || !landArea || !irrigationType) {
            return res.status(400).json({
                success: false,
                message: 'Please fill all required fields',
            });
        }

        // Encrypt Aadhaar
        const encryptedAadhaar = encrypt(aadhaar);

        const farmer = await Farmer.findOneAndUpdate(
            { firebaseUID: uid },
            {
                name,
                phone,
                aadhaar: encryptedAadhaar,
                address,
                state,
                district,
                farmDetails: {
                    landArea,
                    cropTypes: Array.isArray(cropTypes) ? cropTypes : (cropTypes ? [cropTypes] : []),
                    irrigationType,
                    yearsOfExperience: Number(yearsOfExperience) || 0,
                },
                isProfileComplete: true,
                profileCompletedAt: new Date(),
            },
            { new: true, runValidators: true }
        );

        if (!farmer) {
            return res.status(404).json({ success: false, message: 'Farmer not found' });
        }

        return res.json({
            success: true,
            message: 'Profile saved successfully',
            farmer: {
                name: farmer.name,
                email: farmer.email,
                phone: farmer.phone,
                address: farmer.address,
                state: farmer.state,
                district: farmer.district,
                farmDetails: farmer.farmDetails,
                isProfileComplete: farmer.isProfileComplete,
            },
        });
    } catch (error) {
        console.error('SaveProfile error:', error.message);
        return res.status(500).json({ success: false, message: 'Failed to save profile', error: error.message });
    }
};

// GET /farmer/dashboard
const getDashboard = async (req, res) => {
    try {
        const farmer = req.farmer;

        // Get all crop progress for this farmer
        const cropProgresses = await CropProgress.find({ farmerId: farmer._id }).sort({ createdAt: -1 });

        const progressSummary = cropProgresses.map((cp) => {
            const completed = cp.modules.filter((m) => m.status === 'completed').length;
            const total = cp.totalModules || cp.modules.length;
            const current = cp.modules.find((m) => m.status === 'unlocked');
            return {
                _id: cp._id,
                cropName: cp.cropName,
                currentModule: cp.currentModule,
                totalModules: total,
                completedModules: completed,
                isCompleted: cp.isCompleted,
                percentComplete: total ? Math.round((completed / total) * 100) : 0,
                currentModuleTitle: current ? current.title : null,
            };
        });

        return res.json({
            success: true,
            farmer: {
                name: farmer.name,
                email: farmer.email,
                phone: farmer.phone,
                address: farmer.address,
                state: farmer.state,
                district: farmer.district,
                farmDetails: farmer.farmDetails,
                isProfileComplete: farmer.isProfileComplete,
                memberSince: farmer.createdAt,
            },
            cropProgress: progressSummary,
        });
    } catch (error) {
        console.error('Dashboard error:', error.message);
        return res.status(500).json({ success: false, message: 'Failed to load dashboard', error: error.message });
    }
};

module.exports = { saveProfile, getDashboard };
