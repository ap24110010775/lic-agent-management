const Policy = require('../models/Policy');
const Customer = require('../models/Customer');

// @desc    Get all policies for agent
// @route   GET /api/policies
// @access  Private
const getPolicies = async (req, res) => {
  try {
    const policies = await Policy.find({ agent: req.user.id }).populate('customer', 'fullName phoneNumber');
    res.status(200).json(policies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single policy
// @route   GET /api/policies/:id
// @access  Private
const getPolicy = async (req, res) => {
  try {
    const policy = await Policy.findById(req.params.id).populate('customer');

    if (!policy) {
      return res.status(404).json({ message: 'Policy not found' });
    }

    if (policy.agent.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    res.status(200).json(policy);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new policy
// @route   POST /api/policies
// @access  Private
const createPolicy = async (req, res) => {
  try {
    const { 
      customer, policyNumber, policyType, premiumAmount, 
      premiumFrequency, startDate, nextDueDate, maturityDate, 
      sumAssured, agentCommission 
    } = req.body;

    // Check if customer exists and belongs to agent
    const existingCustomer = await Customer.findById(customer);
    if (!existingCustomer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    if (existingCustomer.agent.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized for this customer' });
    }

    const policy = await Policy.create({
      agent: req.user.id,
      customer,
      policyNumber,
      policyType,
      premiumAmount,
      premiumFrequency,
      startDate,
      nextDueDate,
      maturityDate,
      sumAssured,
      agentCommission: agentCommission || 0
    });

    res.status(201).json(policy);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update policy
// @route   PUT /api/policies/:id
// @access  Private
const updatePolicy = async (req, res) => {
  try {
    const policy = await Policy.findById(req.params.id);

    if (!policy) {
      return res.status(404).json({ message: 'Policy not found' });
    }

    if (policy.agent.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    const updatedPolicy = await Policy.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.status(200).json(updatedPolicy);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete policy
// @route   DELETE /api/policies/:id
// @access  Private
const deletePolicy = async (req, res) => {
  try {
    const policy = await Policy.findById(req.params.id);

    if (!policy) {
      return res.status(404).json({ message: 'Policy not found' });
    }

    if (policy.agent.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    await policy.deleteOne();

    res.status(200).json({ id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get upcoming due policies
// @route   GET /api/policies/upcoming
// @access  Private
const getUpcomingDue = async (req, res) => {
  try {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const policies = await Policy.find({
      agent: req.user.id,
      nextDueDate: { $lte: thirtyDaysFromNow },
      paymentStatus: 'Active'
    }).populate('customer', 'fullName phoneNumber').sort({ nextDueDate: 1 });

    res.status(200).json(policies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPolicies,
  getPolicy,
  createPolicy,
  updatePolicy,
  deletePolicy,
  getUpcomingDue
};
