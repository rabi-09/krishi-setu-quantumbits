const rateLimit = require('express-rate-limit');

const aiRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // limit each IP to 5 AI requests per 15 min
    message: {
        success: false,
        message: 'Too many AI generation requests. Please wait 15 minutes before trying again.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});


module.exports = { aiRateLimiter, generalLimiter };
