const Donation = require('../models/Donation');
const Campaign = require('../models/Campaign');
const NGO = require('../models/NGO');
const Transaction = require('../models/Transaction');
const axios = require('axios');

// @desc    Create donation
// @route   POST /api/donations
// @access  Private
exports.createDonation = async (req, res) => {
  try {
    const { campaignId, amount, itemSummary, paymentMethod } = req.body;

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    // Generate transaction ID
    const transactionId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // Create donation
    const donation = await Donation.create({
      donor: req.user.id,
      campaign: campaignId,
      ngo: campaign.ngo,
      amount,
      itemSummary: itemSummary || 'Not specified',
      paymentMethod,
      transactionId,
      status: 'received'
    });

    // Update campaign current amount and donor count
    campaign.currentAmount += amount;
    campaign.donorCount = (campaign.donorCount || 0) + 1;
    await campaign.save();

    // Update NGO total funds received
    const ngo = await NGO.findById(campaign.ngo);
    ngo.totalFundsReceived += amount;
    await ngo.save();

    // Trigger fraud detection check
    try {
      await axios.post(`${process.env.ML_SERVICE_URL || 'http://localhost:5001'}/api/detect-fraud`, {
        ngoId: campaign.ngo.toString(),
        amount: amount,
        type: 'donation'
      });
    } catch (error) {
      console.error('Fraud detection service error:', error.message);
    }

    res.status(201).json({
      success: true,
      donation
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all donations for donor
// @route   GET /api/donations/my-donations
// @access  Private
exports.getMyDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ donor: req.user.id })
      .populate('campaign', 'title description category')
      .populate('ngo', 'name')
      .sort('-donatedAt');

    res.status(200).json({
      success: true,
      count: donations.length,
      donations
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get donation by ID
// @route   GET /api/donations/:id
// @access  Private
exports.getDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate('campaign')
      .populate('ngo')
      .populate('donor', 'name email');

    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }

    // Check if user has access
    if (req.user.role === 'donor' && donation.donor.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.status(200).json({
      success: true,
      donation
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update donation notes
// @route   PATCH /api/donations/:id/notes
// @access  Private
exports.updateDonationNotes = async (req, res) => {
  try {
    const { donorNotes } = req.body;

    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }

    // Check authorization
    if (req.user.role === 'donor' && donation.donor.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    donation.donorNotes = donorNotes || '';
    await donation.save();

    res.status(200).json({
      success: true,
      donation
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get donation usage tracking
// @route   GET /api/donations/:id/tracking
// @access  Private
exports.getDonationTracking = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate('campaign')
      .populate('ngo');

    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }

    if (req.user.role === 'donor' && donation.donor.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Get transactions related to this donation's campaign
    const transactions = await Transaction.find({
      campaign: donation.campaign._id
    }).sort('-createdAt');

    // Calculate usage
    const totalUsed = transactions.reduce((sum, txn) => sum + txn.amount, 0);
    const usagePercentage = donation.campaign.currentAmount > 0 
      ? (totalUsed / donation.campaign.currentAmount) * 100 
      : 0;

    res.status(200).json({
      success: true,
      donation,
      tracking: {
        totalDonated: donation.amount,
        totalUsed,
        usagePercentage: usagePercentage.toFixed(2),
        transactions
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete donation
// @route   DELETE /api/donations/:id
// @access  Private
exports.deleteDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }

    // Check authorization - only donors can delete their own donations
    if (req.user.role === 'donor' && donation.donor.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this donation' });
    }

    // Get campaign to update donorCount
    const campaign = await Campaign.findById(donation.campaign);
    if (campaign) {
      campaign.currentAmount -= donation.amount;
      campaign.donorCount = Math.max((campaign.donorCount || 1) - 1, 0);
      await campaign.save();
    }

    // Delete the donation
    await Donation.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Donation deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
