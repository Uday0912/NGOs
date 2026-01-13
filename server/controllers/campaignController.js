const Campaign = require('../models/Campaign');
const NGO = require('../models/NGO');

// @desc    Get all campaigns
// @route   GET /api/campaigns
// @access  Public
exports.getCampaigns = async (req, res) => {
  try {
    const { status, category, ngo } = req.query;
    const query = {};

    if (status) query.status = status;
    if (category) query.category = category;
    if (ngo) query.ngo = ngo;

    let campaigns = await Campaign.find(query)
      .populate('ngo', 'name status')
      .sort('-createdAt');

    // Ensure all campaigns have required fields for frontend
    campaigns = campaigns.map(campaign => {
      const campaignObj = campaign.toObject();
      // Set defaults if fields don't exist
      if (!campaignObj.donorCount) campaignObj.donorCount = 0;
      if (!campaignObj.deadline) campaignObj.deadline = campaignObj.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      return campaignObj;
    });

    res.status(200).json({
      success: true,
      count: campaigns.length,
      campaigns
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single campaign
// @route   GET /api/campaigns/:id
// @access  Public
exports.getCampaign = async (req, res) => {
  try {
    let campaign = await Campaign.findById(req.params.id)
      .populate('ngo');

    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    // Ensure required fields have defaults
    const campaignObj = campaign.toObject();
    if (!campaignObj.donorCount) campaignObj.donorCount = 0;
    if (!campaignObj.deadline) campaignObj.deadline = campaignObj.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    res.status(200).json({
      success: true,
      campaign: campaignObj
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create campaign
// @route   POST /api/campaigns
// @access  Private (NGO)
exports.createCampaign = async (req, res) => {
  try {
    // Verify user is NGO and has verified NGO
    const user = req.user;
    if (user.role !== 'ngo' || !user.ngoId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Only verified NGOs can create campaigns' 
      });
    }

    const ngo = await NGO.findById(user.ngoId);
    if (!ngo || ngo.status !== 'verified') {
      return res.status(403).json({ 
        success: false, 
        message: 'Your NGO is not verified yet' 
      });
    }

    const campaign = await Campaign.create({
      ...req.body,
      ngo: user.ngoId
    });

    res.status(201).json({
      success: true,
      campaign
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update campaign
// @route   PUT /api/campaigns/:id
// @access  Private (NGO)
exports.updateCampaign = async (req, res) => {
  try {
    let campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    // Check ownership
    if (campaign.ngo.toString() !== req.user.ngoId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    campaign = await Campaign.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      campaign
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete campaign
// @route   DELETE /api/campaigns/:id
// @access  Private (NGO)
exports.deleteCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    if (campaign.ngo.toString() !== req.user.ngoId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await campaign.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Campaign deleted'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

