const express = require('express');
const router = express.Router();
const { completeModule, uploadProof, upload } = require('../controllers/moduleController');
const { verifyJWT, requireCompleteProfile } = require('../middleware/auth');

router.post('/complete', verifyJWT, requireCompleteProfile, completeModule);
router.post('/upload-proof', verifyJWT, requireCompleteProfile, upload.single('proof'), uploadProof);

module.exports = router;
