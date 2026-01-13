const mongoose = require('mongoose');

const CampaignSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add campaign title']
  },
  description: {
    type: String,
    required: [true, 'Please add campaign description']
  },
  ngo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'NGO',
    required: true
  },
  targetAmount: {
    type: Number,
    required: [true, 'Please add target amount']
  },
  currentAmount: {
    type: Number,
    default: 0
  },
  donorCount: {
    type: Number,
    default: 0
  },
  deadline: {
    type: Date,
    default: function() {
      return this.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    }
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active'
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date,
    required: [true, 'Please add end date']
  },
  category: {
    type: String,
    enum: ['Education', 'Healthcare', 'Food', 'Shelter', 'Environment', 'Women Empowerment', 'Disaster Relief', 'Other'],
    required: true
  },
  image: {
    type: String
  },
  impactMetrics: {
    peopleHelped: {
      type: Number,
      default: 0
    },
    resourcesDistributed: {
      type: String,
      default: ''
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Campaign', CampaignSchema);

