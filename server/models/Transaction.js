const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  ngo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'NGO',
    required: true
  },
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign'
  },
  amount: {
    type: Number,
    required: true
  },
  description: {
    type: String,
    required: [true, 'Please add transaction description']
  },
  category: {
    type: String,
    enum: ['Food', 'Medical', 'Education', 'Shelter', 'Administrative', 'Transport', 'Other'],
    required: true
  },
  bill: {
    type: String // File path
  },
  proof: {
    type: String // File path
  },
  peopleHelped: {
    type: Number,
    default: 0
  },
  location: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Transaction', TransactionSchema);

