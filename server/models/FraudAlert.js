const mongoose = require('mongoose');

const FraudAlertSchema = new mongoose.Schema({
  ngo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'NGO',
    required: true
  },
  riskScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  alertType: {
    type: String,
    enum: ['high_withdrawal', 'spike_usage', 'low_impact', 'pattern_anomaly', 'suspicious_transaction'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  mlModel: {
    type: String,
    default: 'isolation_forest'
  },
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'false_positive', 'confirmed'],
    default: 'pending'
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('FraudAlert', FraudAlertSchema);

