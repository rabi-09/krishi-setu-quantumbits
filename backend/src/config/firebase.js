const admin = require('firebase-admin');
const path = require('path');

let serviceAccount;
try {
    serviceAccount = require(path.resolve(process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './serviceAccountKey.json'));
} catch (err) {
    console.error('⚠️  Firebase service account key not found:', err.message);
    process.exit(1);
}

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
    console.log('✅ Firebase Admin SDK initialized');
}

module.exports = admin;
