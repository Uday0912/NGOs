const express = require('express');
const router = express.Router();
const {
  createDonation,
  getMyDonations,
  getDonation,
  getDonationTracking,
  updateDonationNotes,
  deleteDonation
} = require('../controllers/donationController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/', createDonation);
router.get('/my-donations', getMyDonations);
router.get('/:id', getDonation);
router.get('/:id/tracking', getDonationTracking);
router.patch('/:id/notes', updateDonationNotes);
router.delete('/:id', deleteDonation);

module.exports = router;

