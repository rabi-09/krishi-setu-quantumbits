const express = require('express');
const router = express.Router();
const { generateModules, getModules, downloadCertificate, cancelCrop } = require('../controllers/cropController');
const { verifyJWT, requireCompleteProfile } = require('../middleware/auth');
const { aiRateLimiter } = require('../middleware/rateLimiter');

router.post('/generate', verifyJWT, requireCompleteProfile, aiRateLimiter, generateModules);
router.get('/modules', verifyJWT, requireCompleteProfile, getModules);

module.exports = router;
