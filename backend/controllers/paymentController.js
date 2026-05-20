const Payment = require('../models/Payment');
const Policy = require('../models/Policy');

// @desc    Get all payments for agent
// @route   GET /api/payments
// @access  Private
const getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ agent: req.user.id })
      .populate('customer', 'fullName')
      .populate('policy', 'policyNumber premiumAmount');
    res.status(200).json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new payment
// @route   POST /api/payments
// @access  Private
const createPayment = async (req, res) => {
  try {
    const { policyId, amountPaid, paymentDate, paymentMethod, transactionReference, receiptImage } = req.body;

    // Check if policy exists
    const policy = await Policy.findById(policyId);
    if (!policy) {
      return res.status(404).json({ message: 'Policy not found' });
    }

    if (policy.agent.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    const payment = await Payment.create({
      agent: req.user.id,
      policy: policyId,
      customer: policy.customer,
      amountPaid,
      paymentDate: paymentDate || Date.now(),
      paymentMethod,
      transactionReference,
      receiptImage,
    });

    // Automatically update the policy's next due date based on frequency
    let nextDate = new Date(policy.nextDueDate);
    switch (policy.premiumFrequency) {
      case 'Monthly':
        nextDate.setMonth(nextDate.getMonth() + 1);
        break;
      case 'Quarterly':
        nextDate.setMonth(nextDate.getMonth() + 3);
        break;
      case 'Half-Yearly':
        nextDate.setMonth(nextDate.getMonth() + 6);
        break;
      case 'Yearly':
        nextDate.setFullYear(nextDate.getFullYear() + 1);
        break;
    }
    
    await Policy.findByIdAndUpdate(policyId, { nextDueDate: nextDate });

    res.status(201).json(payment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPayments,
  createPayment,
};
