const NGO = require('../models/NGO');
const Campaign = require('../models/Campaign');
const Transaction = require('../models/Transaction');
const Donation = require('../models/Donation');
const axios = require('axios');
const nodemailer = require('nodemailer');

// Email transporter setup
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// @desc    Get all NGOs
// @route   GET /api/ngo
// @access  Public
exports.getNGOs = async (req, res) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};

    const ngos = await NGO.find(query)
      .select('-documents')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: ngos.length,
      ngos
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single NGO
// @route   GET /api/ngo/:id
// @access  Public
exports.getNGO = async (req, res) => {
  try {
    const ngo = await NGO.findById(req.params.id);

    if (!ngo) {
      return res.status(404).json({ success: false, message: 'NGO not found' });
    }

    res.status(200).json({
      success: true,
      ngo
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update fund usage
// @route   POST /api/ngo/fund-usage
// @access  Private (NGO)
exports.updateFundUsage = async (req, res) => {
  try {
    const { campaignId, amount, description, category, peopleHelped, location } = req.body;

    const user = req.user;
    if (user.role !== 'ngo' || !user.ngoId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Only NGOs can update fund usage' 
      });
    }

    // Get campaign
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    if (campaign.ngo.toString() !== user.ngoId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Check if enough funds available
    const usedFunds = await Transaction.find({ campaign: campaignId }).then(
      txns => txns.reduce((sum, txn) => sum + txn.amount, 0)
    );

    if (campaign.currentAmount - usedFunds < amount) {
      return res.status(400).json({ 
        success: false, 
        message: 'Insufficient funds in campaign' 
      });
    }

    // Create transaction
    const transaction = await Transaction.create({
      ngo: user.ngoId,
      campaign: campaignId,
      amount,
      description,
      category,
      peopleHelped,
      location,
      bill: req.files?.bill ? req.files.bill[0].path : undefined,
      proof: req.files?.proof ? req.files.proof[0].path : undefined,
      status: 'approved' // Auto-approve for now, can be reviewed by admin later
    });

    // Update NGO total funds used
    const ngo = await NGO.findById(user.ngoId);
    ngo.totalFundsUsed += amount;
    
    // Update transparency score (based on proof submission)
    if (req.files?.proof || req.files?.bill) {
      ngo.transparencyScore = Math.min(ngo.transparencyScore + 5, 100);
    }
    
    await ngo.save();

    // Update campaign impact metrics
    if (peopleHelped) {
      campaign.impactMetrics.peopleHelped += peopleHelped;
    }
    await campaign.save();

    // Update donation statuses
    await Donation.updateMany(
      { campaign: campaignId, status: 'received' },
      { $set: { status: 'allocated', allocatedAt: new Date() } }
    );

    // Send notifications to donors
    const donations = await Donation.find({ campaign: campaignId }).populate('donor');
    for (const donation of donations) {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: donation.donor.email,
          subject: 'Fund Usage Update - Your Donation',
          html: `
            <h2>Fund Usage Update</h2>
            <p>Dear ${donation.donor.name},</p>
            <p>Your donation of ₹${donation.amount} has been used for: ${description}</p>
            <p>Category: ${category}</p>
            <p>People Helped: ${peopleHelped || 'N/A'}</p>
            <p>Thank you for your contribution!</p>
          `
        });
      } catch (emailError) {
        console.error('Email error:', emailError);
      }
    }

    // Trigger fraud detection
    try {
      await axios.post(`${process.env.ML_SERVICE_URL || 'http://localhost:5001'}/api/detect-fraud`, {
        ngoId: user.ngoId.toString(),
        amount: amount,
        type: 'transaction',
        transactionId: transaction._id.toString()
      });
    } catch (error) {
      console.error('Fraud detection service error:', error.message);
    }

    res.status(201).json({
      success: true,
      transaction
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get NGO dashboard data
// @route   GET /api/ngo/dashboard
// @access  Private (NGO)
exports.getNGODashboard = async (req, res) => {
  try {
    const user = req.user;
    if (user.role !== 'ngo' || !user.ngoId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const ngo = await NGO.findById(user.ngoId);
    const campaigns = await Campaign.find({ ngo: user.ngoId });
    const transactions = await Transaction.find({ ngo: user.ngoId }).sort('-createdAt').limit(10);
    const donations = await Donation.find({ ngo: user.ngoId }).sort('-donatedAt').limit(10);

    // Calculate metrics
    const totalCampaigns = campaigns.length;
    const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
    const totalDonations = donations.length;

    res.status(200).json({
      success: true,
      dashboard: {
        ngo,
        metrics: {
          totalFundsReceived: ngo.totalFundsReceived,
          totalFundsUsed: ngo.totalFundsUsed,
          transparencyScore: ngo.transparencyScore,
          riskScore: ngo.riskScore,
          totalCampaigns,
          activeCampaigns,
          totalDonations
        },
        recentTransactions: transactions,
        recentDonations: donations,
        campaigns
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

