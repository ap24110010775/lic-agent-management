const Customer = require('../models/Customer');

// @desc    Get all customers for agent
// @route   GET /api/customers
// @access  Private
const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find({ agent: req.user.id });
    res.status(200).json(customers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single customer
// @route   GET /api/customers/:id
// @access  Private
const getCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    if (customer.agent.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    res.status(200).json(customer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new customer
// @route   POST /api/customers
// @access  Private
const createCustomer = async (req, res) => {
  try {
    const { fullName, phoneNumber, email, address, aadhaarNumber, nomineeName, nomineeRelation, notes } = req.body;
    let photo = '';
    if (req.file) {
      // build accessible URL to the uploaded file
      photo = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    } else if (req.body.photo) {
      photo = req.body.photo;
    }

    if (!fullName || !phoneNumber) {
      return res.status(400).json({ message: 'Please add required fields (fullName, phoneNumber)' });
    }

    const customer = await Customer.create({
      agent: req.user.id,
      fullName,
      phoneNumber,
      email,
      address,
      photo,
      aadhaarNumber,
      nomineeName,
      nomineeRelation,
      notes,
    });

    res.status(201).json(customer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private
const updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    if (customer.agent.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    // handle photo file if uploaded
    if (req.file) {
      req.body.photo = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    const updatedCustomer = await Customer.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.status(200).json(updatedCustomer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private
const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    if (customer.agent.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    await customer.deleteOne();

    res.status(200).json({ id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};
