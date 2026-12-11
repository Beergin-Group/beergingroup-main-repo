const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const medicineRoutes = require('./medicineRoutes');
const scheduleRoutes = require('./scheduleRoutes');
const doseLogRoutes = require('./doseLogRoutes');
const adherenceRoutes = require('./adherenceRoutes');
const caregiverRoutes = require('./caregiverRoutes');
const doseLogController = require('../controllers/doseLogController');
const adherenceController = require('../controllers/adherenceController');
const { authenticate } = require('../middleware/auth');

router.use('/auth', authRoutes);
router.use('/medicines', medicineRoutes);
router.use('/schedules', scheduleRoutes);
router.use('/dose-logs', doseLogRoutes);
router.use('/doses', doseLogRoutes);
router.post('/doses/log', authenticate, doseLogController.record);
router.use('/adherence', adherenceRoutes);
router.get('/reports/adherence', authenticate, adherenceController.getSummary);
router.use('/caregiver', caregiverRoutes);

module.exports = router;
