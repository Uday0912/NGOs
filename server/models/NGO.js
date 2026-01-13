const mongoose = require('mongoose');

const NGOSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add NGO name'],
    unique: true
  },
  registrationNumber: {
    type: String,
    required: [true, 'Please add registration number'],
    unique: true
  },
  panNumber: {
    type: String,
    required: [true, 'Please add PAN number'],
    unique: true
  },
  licenseNumber: {
    type: String,
    required: [true, 'Please add license number'],
    unique: true
  },
  description: {
    type: String,
    required: [true, 'Please add description']
  },
  address: {
    type: String,
    required: [true, 'Please add address']
  },
  city: {
    type: String,
    required: true
  },
  state: {
    type: String,
    required: true
  },
  pincode: {
    type: String,
    required: true
  },
  website: {
    type: String
  },
  documents: {
    registration: {
      type: String, // File path
      required: true
    },
    pan: {
      type: String,
      required: true
    },
    license: {
      type: String,
      required: true
    }
  },
  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  verifiedAt: {
    type: Date
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  transparencyScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  riskScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  totalFundsReceived: {
    type: Number,
    default: 0
  },
  totalFundsUsed: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('NGO', NGOSchema);

