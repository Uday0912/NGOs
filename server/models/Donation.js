const mongoose = require('mongoose');

const DonationSchema = new mongoose.Schema({
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
    required: true
  },
  ngo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'NGO',
    required: true
  },
  amount: {
    type: Number,
    required: [true, 'Please add donation amount']
  },
  itemSummary: {
    type: String,
    default: 'Not specified',
    maxlength: 500
  },
  donorNotes: {
    type: String,
    default: '',
    maxlength: 1000
  },
  status: {
    type: String,
    enum: ['received', 'allocated', 'used'],
    default: 'received'
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'upi', 'netbanking', 'wallet'],
    required: true
  },
  transactionId: {
    type: String,
    required: true,
    unique: true
  },
  donatedAt: {
    type: Date,
    default: Date.now
  },
  allocatedAt: {
    type: Date
  },
  usedAt: {
    type: Date
  }
});

module.exports = mongoose.model('Donation', DonationSchema);

