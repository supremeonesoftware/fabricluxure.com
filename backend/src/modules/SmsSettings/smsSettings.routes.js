const express = require('express');
const smsSettingsController = require('./smsSettings.controller');
const { authenticateAdminToken } = require('../../middleware/adminAuth.middleware');

const publicRouter = express.Router();
const adminRouter = express.Router();

// Public route: lets the sign-in page know whether mobile OTP login is available
publicRouter.get('/status', smsSettingsController.getSmsLoginStatus);

// Admin routes
adminRouter.get('/', authenticateAdminToken, smsSettingsController.getSmsSettings);
adminRouter.put('/', authenticateAdminToken, smsSettingsController.updateSmsSettings);
adminRouter.post('/test', authenticateAdminToken, smsSettingsController.sendTestSms);

module.exports = {
    publicRouter,
    adminRouter
};
