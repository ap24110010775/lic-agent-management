const mongoose = require('mongoose');

const policySchema = mongoose.Schema(
  {
    agent: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Customer',
    },
    policyNumber: {
      type: String,
      required: [true, 'Please add a policy number'],
      unique: true,
    },
    policyType: {
      type: String,
      required: true,
    },
    premiumAmount: {
      type: Number,
      required: true,
    },
    premiumFrequency: {
      type: String,
      enum: ['Monthly', 'Quarterly', 'Half-Yearly', 'Yearly'],
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    nextDueDate: {
      type: Date,
      required: true,
    },
    maturityDate: {
      type: Date,
      required: true,
    },
    sumAssured: {
      type: Number,
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['Active', 'Lapsed', 'Matured'],
      default: 'Active',
    },
    agentCommission: {
      type: Number,
      default: 0,
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Policy', policySchema);
