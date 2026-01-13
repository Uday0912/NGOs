const express = require('express');
const router = express.Router();
const {
  getNGOs,
  getNGO,
  updateFundUsage,
  getNGODashboard
} = require('../controllers/ngoController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getNGOs);
router.get('/:id', getNGO);

router.use(protect);
router.get('/dashboard/data', authorize('ngo'), getNGODashboard);
router.post(
  '/fund-usage',
  authorize('ngo'),
  upload.fields([
    { name: 'bill', maxCount: 1 },
    { name: 'proof', maxCount: 1 }
  ]),
  updateFundUsage
);

module.exports = router;

