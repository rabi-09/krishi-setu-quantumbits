const express = require('express');
const router = express.Router();
const { saveProfile, getDashboard } = require('../controllers/farmerController');
const { verifyJWT, requireCompleteProfile } = require('../middleware/auth');

router.post('/profile', verifyJWT, saveProfile);
router.get('/dashboard', verifyJWT, requireCompleteProfile, getDashboard);

module.exports = router;
