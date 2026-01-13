const FraudAlert = require('../models/FraudAlert');
const NGO = require('../models/NGO');
const Transaction = require('../models/Transaction');

// Create fraud alert
exports.createFraudAlert = async (ngoId, riskScore, alertType, description) => {
  try {
    const alert = await FraudAlert.create({
      ngo: ngoId,
      riskScore,
      alertType,
      description
    });

    // Update NGO risk score
    const ngo = await NGO.findById(ngoId);
    if (ngo) {
      ngo.riskScore = Math.max(ngo.riskScore, riskScore);
      await ngo.save();
    }

    return alert;
  } catch (error) {
    console.error('Error creating fraud alert:', error);
    return null;
  }
};

// Analyze transaction patterns
exports.analyzeTransactionPattern = async (ngoId, newAmount) => {
  try {
    const transactions = await Transaction.find({ ngo: ngoId })
      .sort('-createdAt')
      .limit(20);

    if (transactions.length < 3) return null;

    const amounts = transactions.map(t => t.amount);
    const avgAmount = amounts.reduce((sum, a) => sum + a, 0) / amounts.length;
    const stdDev = Math.sqrt(
      amounts.reduce((sum, a) => sum + Math.pow(a - avgAmount, 2), 0) / amounts.length
    );

    // Check for spike (amount > 2 standard deviations from mean)
    if (newAmount > avgAmount + 2 * stdDev) {
      return {
        riskScore: 70,
        alertType: 'spike_usage',
        description: `Unusual high transaction detected: ₹${newAmount} (Average: ₹${avgAmount.toFixed(2)})`
      };
    }

    return null;
  } catch (error) {
    console.error('Error analyzing transaction pattern:', error);
    return null;
  }
};

