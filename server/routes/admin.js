const express = require('express');
const router = express.Router();
const {
  getPendingNGOs,
  verifyNGO,
  getFraudAlerts,
  updateFraudAlert,
  getAdminDashboard,
  getUsers
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/pending-ngos', getPendingNGOs);
router.put('/verify-ngo/:id', verifyNGO);
router.get('/fraud-alerts', getFraudAlerts);
router.put('/fraud-alerts/:id', updateFraudAlert);
router.get('/users', getUsers);

module.exports = router;

