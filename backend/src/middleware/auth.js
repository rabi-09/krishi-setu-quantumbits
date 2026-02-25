const jwt = require('jsonwebtoken');
const admin = require('../config/firebase');
const Farmer = require('../models/Farmer');

// Verify JWT token
const verifyJWT = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: 'No token provided' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;

        // Fetch farmer from DB
        const farmer = await Farmer.findOne({ firebaseUID: decoded.uid });
        if (!farmer) {
            return res.status(401).json({ success: false, message: 'Farmer not found' });
        }
        req.farmer = farmer;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: 'Token expired' });
        }
        return res.status(401).json({ success: false, message: 'Invalid token' });
    }
};


// Check profile completion
const requireCompleteProfile = (req, res, next) => {
    if (!req.farmer.isProfileComplete) {
        return res.status(403).json({
            success: false,
            message: 'Profile not complete',
            redirectTo: '/profile-completion',
        });
    }
    next();
};

module.exports = { verifyJWT, verifyFirebaseToken, requireCompleteProfile };
