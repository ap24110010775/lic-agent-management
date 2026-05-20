const mongoose = require('mongoose');

const customerSchema = mongoose.Schema(
  {
    agent: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    fullName: {
      type: String,
      required: [true, 'Please add a full name'],
    },
    phoneNumber: {
      type: String,
      required: [true, 'Please add a phone number'],
    },
    email: {
      type: String,
    },
    address: {
      type: String,
    },
    aadhaarNumber: {
      type: String,
    },
    nomineeName: {
      type: String,
    },
    nomineeRelation: {
      type: String,
    },
    photo: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Customer', customerSchema);
