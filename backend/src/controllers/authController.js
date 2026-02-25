const jwt = require('jsonwebtoken');
const admin = require('../config/firebase');
const Farmer = require('../models/Farmer');

// POST /auth/register
const register = async (req, res) => {
    try {
        const { name, email } = req.body;
        const { uid } = req.firebaseUser;

        // Check if farmer already exists
        const existing = await Farmer.findOne({ firebaseUID: uid });
        if (existing) {
            const token = jwt.sign(
                { uid, email: existing.email, farmerId: existing._id },
                process.env.JWT_SECRET,
                { expiresIn: '7d' }
            );
            return res.json({
                success: true,
                message: 'Already registered',
                token,
                isProfileComplete: existing.isProfileComplete,
                farmer: { name: existing.name, email: existing.email },
            });
        }

        // Create new farmer
        const farmer = await Farmer.create({
            firebaseUID: uid,
            email: email || req.firebaseUser.email,
            name: name || req.firebaseUser.name || 'Farmer',
            isProfileComplete: false,
        });

        const token = jwt.sign(
            { uid, email: farmer.email, farmerId: farmer._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        return res.status(201).json({
            success: true,
            message: 'Registration successful',
            token,
            isProfileComplete: false,
            farmer: { name: farmer.name, email: farmer.email },
        });
    } catch (error) {
        console.error('Register error:', error.message);
        return res.status(500).json({ success: false, message: 'Registration failed', error: error.message });
    }
};

// POST /auth/login
const login = async (req, res) => {
    try {
        const { uid } = req.firebaseUser;

        const farmer = await Farmer.findOne({ firebaseUID: uid });
        if (!farmer) {
            return res.status(404).json({
                success: false,
                message: 'Farmer not found. Please register first.',
            });
        }

        const token = jwt.sign(
            { uid, email: farmer.email, farmerId: farmer._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        return res.json({
            success: true,
            message: 'Login successful',
            token,
            isProfileComplete: farmer.isProfileComplete,
            farmer: { name: farmer.name, email: farmer.email },
        });
    } catch (error) {
        console.error('Login error:', error.message);
        return res.status(500).json({ success: false, message: 'Login failed', error: error.message });
    }
};

module.exports = { register, login };
