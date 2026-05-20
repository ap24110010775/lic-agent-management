const mongoose = require('mongoose');

const paymentSchema = mongoose.Schema(
  {
    agent: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    policy: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Policy',
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Customer',
    },
    amountPaid: {
      type: Number,
      required: true,
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'Cheque', 'Online', 'Card'],
      default: 'Online',
    },
    transactionReference: {
      type: String,
    },
    receiptImage: {
      type: String,
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Payment', paymentSchema);
