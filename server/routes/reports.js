const express = require('express');
const router = express.Router();
const {
  getDonorReport,
  getCampaignAnalytics,
  generatePDFReport
} = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/donor/:donationId', getDonorReport);
router.get('/campaign/:campaignId', getCampaignAnalytics);
router.get('/pdf/:donationId', generatePDFReport);

module.exports = router;

