const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');
const { verifyFirebaseToken } = require('../middleware/auth');

router.post('/register', verifyFirebaseToken, register);
router.post('/login', verifyFirebaseToken, login);

module.exports = router;
