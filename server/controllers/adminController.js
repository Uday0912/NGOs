const NGO = require('../models/NGO');
const User = require('../models/User');
const FraudAlert = require('../models/FraudAlert');
const Donation = require('../models/Donation');
const Transaction = require('../models/Transaction');
const Campaign = require('../models/Campaign');

// @desc    Get all pending NGOs
// @route   GET /api/admin/pending-ngos
// @access  Private (Admin)
exports.getPendingNGOs = async (req, res) => {
  try {
    const ngos = await NGO.find({ status: 'pending' }).sort('-createdAt');

    res.status(200).json({
      success: true,
      count: ngos.length,
      ngos
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify NGO
// @route   PUT /api/admin/verify-ngo/:id
// @access  Private (Admin)
exports.verifyNGO = async (req, res) => {
  try {
    const { status, remarks } = req.body; // status: 'verified' or 'rejected'

    const ngo = await NGO.findById(req.params.id);
    if (!ngo) {
      return res.status(404).json({ success: false, message: 'NGO not found' });
    }

    ngo.status = status;
    ngo.verifiedAt = new Date();
    ngo.verifiedBy = req.user.id;

    if (status === 'verified') {
      ngo.transparencyScore = 50; // Initial score for verified NGO
    }

    await ngo.save();

    res.status(200).json({
      success: true,
      ngo
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all fraud alerts
// @route   GET /api/admin/fraud-alerts
// @access  Private (Admin)
exports.getFraudAlerts = async (req, res) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};

    const alerts = await FraudAlert.find(query)
      .populate('ngo', 'name registrationNumber')
      .populate('reviewedBy', 'name')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: alerts.length,
      alerts
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update fraud alert status
// @route   PUT /api/admin/fraud-alerts/:id
// @access  Private (Admin)
exports.updateFraudAlert = async (req, res) => {
  try {
    const { status } = req.body;

    const alert = await FraudAlert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ success: false, message: 'Alert not found' });
    }

    alert.status = status;
    alert.reviewedBy = req.user.id;
    alert.reviewedAt = new Date();

    await alert.save();

    // If confirmed, update NGO risk score
    if (status === 'confirmed') {
      const ngo = await NGO.findById(alert.ngo);
      ngo.riskScore = Math.min(ngo.riskScore + 20, 100);
      await ngo.save();
    }

    res.status(200).json({
      success: true,
      alert
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get admin dashboard
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
exports.getAdminDashboard = async (req, res) => {
  try {
    const totalNGOs = await NGO.countDocuments();
    const verifiedNGOs = await NGO.countDocuments({ status: 'verified' });
    const pendingNGOs = await NGO.countDocuments({ status: 'pending' });
    
    const totalDonations = await Donation.countDocuments();
    const totalDonationAmount = await Donation.aggregate([
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    const totalTransactions = await Transaction.countDocuments();
    const totalUsers = await User.countDocuments();
    
    const pendingAlerts = await FraudAlert.countDocuments({ status: 'pending' });
    
    const recentNGOs = await NGO.find().sort('-createdAt').limit(5);
    const recentAlerts = await FraudAlert.find()
      .populate('ngo', 'name')
      .sort('-createdAt')
      .limit(5);

    res.status(200).json({
      success: true,
      dashboard: {
        metrics: {
          totalNGOs,
          verifiedNGOs,
          pendingNGOs,
          totalDonations,
          totalDonationAmount: totalDonationAmount[0]?.total || 0,
          totalTransactions,
          totalUsers,
          pendingAlerts
        },
        recentNGOs,
        recentAlerts
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').populate('ngoId').sort('-createdAt');

    res.status(200).json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

