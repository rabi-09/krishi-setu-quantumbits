require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./src/config/db');

// Init Firebase Admin (executed on import)
require('./src/config/firebase');
// Init Cloudinary
require('./src/config/cloudinary');

// Routes
const authRoutes = require('./src/routes/auth');
const farmerRoutes = require('./src/routes/farmer');
const cropRoutes = require('./src/routes/crop');
const moduleRoutes = require('./src/routes/module');

const { generalLimiter } = require('./src/middleware/rateLimiter');

const app = express();

// Security
app.use(helmet({
    crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));


// API routes
app.use('/auth', authRoutes);
app.use('/farmer', farmerRoutes);
app.use('/crop', cropRoutes);
app.use('/module', moduleRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});


const PORT = process.env.PORT || 5000;

// Connect DB then start server
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 KrishiSetu API running on port ${PORT}`);
        console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
});
