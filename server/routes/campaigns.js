const express = require('express');
const router = express.Router();
const {
  getCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  deleteCampaign
} = require('../controllers/campaignController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getCampaigns);
router.get('/:id', getCampaign);

router.use(protect);
router.post('/', authorize('ngo'), createCampaign);
router.put('/:id', authorize('ngo'), updateCampaign);
router.delete('/:id', authorize('ngo'), deleteCampaign);

module.exports = router;

