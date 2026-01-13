const Donation = require('../models/Donation');
const Transaction = require('../models/Transaction');
const Campaign = require('../models/Campaign');
const NGO = require('../models/NGO');
const PDFDocument = require('pdfkit');

// @desc    Get impact report for donor
// @route   GET /api/reports/donor/:donationId
// @access  Private
exports.getDonorReport = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.donationId)
      .populate('campaign')
      .populate('ngo');

    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }

    if (req.user.role === 'donor' && donation.donor.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const transactions = await Transaction.find({ campaign: donation.campaign._id });
    
    const totalUsed = transactions.reduce((sum, txn) => sum + txn.amount, 0);
    const peopleHelped = transactions.reduce((sum, txn) => sum + (txn.peopleHelped || 0), 0);

    const report = {
      donation: {
        amount: donation.amount,
        date: donation.donatedAt,
        campaign: donation.campaign.title,
        ngo: donation.ngo.name
      },
      impact: {
        totalUsed,
        usagePercentage: donation.campaign.currentAmount > 0 
          ? (totalUsed / donation.campaign.currentAmount) * 100 
          : 0,
        peopleHelped,
        transactions: transactions.length
      },
      transactions: transactions.map(txn => ({
        amount: txn.amount,
        description: txn.description,
        category: txn.category,
        date: txn.createdAt,
        peopleHelped: txn.peopleHelped
      }))
    };

    res.status(200).json({
      success: true,
      report
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get campaign analytics
// @route   GET /api/reports/campaign/:campaignId
// @access  Private
exports.getCampaignAnalytics = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.campaignId)
      .populate('ngo');

    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    const donations = await Donation.find({ campaign: req.params.campaignId });
    const transactions = await Transaction.find({ campaign: req.params.campaignId });

    const totalDonated = donations.reduce((sum, d) => sum + d.amount, 0);
    const totalUsed = transactions.reduce((sum, t) => sum + t.amount, 0);
    const peopleHelped = transactions.reduce((sum, t) => sum + (t.peopleHelped || 0), 0);

    // Monthly breakdown
    const monthlyDonations = {};
    donations.forEach(d => {
      const month = d.donatedAt.toISOString().substring(0, 7);
      monthlyDonations[month] = (monthlyDonations[month] || 0) + d.amount;
    });

    // Category breakdown
    const categoryBreakdown = {};
    transactions.forEach(t => {
      categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + t.amount;
    });

    res.status(200).json({
      success: true,
      analytics: {
        campaign,
        summary: {
          targetAmount: campaign.targetAmount,
          currentAmount: campaign.currentAmount,
          totalDonated,
          totalUsed,
          remaining: campaign.currentAmount - totalUsed,
          usagePercentage: campaign.currentAmount > 0 
            ? (totalUsed / campaign.currentAmount) * 100 
            : 0,
          donationsCount: donations.length,
          transactionsCount: transactions.length,
          peopleHelped
        },
        monthlyDonations,
        categoryBreakdown
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Generate PDF report
// @route   GET /api/reports/pdf/:donationId
// @access  Private
exports.generatePDFReport = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.donationId)
      .populate('campaign')
      .populate('ngo')
      .populate('donor');

    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }

    const transactions = await Transaction.find({ campaign: donation.campaign._id });
    const totalUsed = transactions.reduce((sum, txn) => sum + txn.amount, 0);

    // Create PDF
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=donation-report-${req.params.donationId}.pdf`);

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Donation Impact Report', { align: 'center' });
    doc.moveDown();

    // Donation Details
    doc.fontSize(16).text('Donation Details', { underline: true });
    doc.fontSize(12);
    doc.text(`Amount: ₹${donation.amount}`);
    doc.text(`Date: ${donation.donatedAt.toLocaleDateString()}`);
    doc.text(`Campaign: ${donation.campaign.title}`);
    doc.text(`NGO: ${donation.ngo.name}`);
    doc.moveDown();

    // Impact Summary
    doc.fontSize(16).text('Impact Summary', { underline: true });
    doc.fontSize(12);
    doc.text(`Total Used: ₹${totalUsed}`);
    doc.text(`Usage Percentage: ${((totalUsed / donation.amount) * 100).toFixed(2)}%`);
    doc.text(`People Helped: ${transactions.reduce((sum, t) => sum + (t.peopleHelped || 0), 0)}`);
    doc.moveDown();

    // Transactions
    if (transactions.length > 0) {
      doc.fontSize(16).text('Fund Usage Details', { underline: true });
      doc.fontSize(12);
      transactions.forEach((txn, index) => {
        doc.text(`${index + 1}. ${txn.description}`);
        doc.text(`   Amount: ₹${txn.amount} | Category: ${txn.category} | Date: ${txn.createdAt.toLocaleDateString()}`);
        if (txn.peopleHelped) {
          doc.text(`   People Helped: ${txn.peopleHelped}`);
        }
        doc.moveDown(0.5);
      });
    }

    doc.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

