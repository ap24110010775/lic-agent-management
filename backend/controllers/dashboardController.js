const mongoose = require('mongoose');
const Customer = require('../models/Customer');
const Policy = require('../models/Policy');
const Payment = require('../models/Payment');

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res) => {
  try {
    const agentId = req.user.id;
    const agentObjectId = new mongoose.Types.ObjectId(agentId);

    const totalCustomers = await Customer.countDocuments({ agent: agentObjectId });
    const totalPolicies = await Policy.countDocuments({ agent: agentObjectId });
    
    const now = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const upcomingDue = await Policy.countDocuments({
      agent: agentObjectId,
      nextDueDate: { $gte: now, $lte: thirtyDaysFromNow },
      paymentStatus: 'Active'
    });

    const overdue = await Policy.countDocuments({
      agent: agentObjectId,
      nextDueDate: { $lt: now },
      paymentStatus: 'Active'
    });

    // Get current month collection
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const monthlyPayments = await Payment.aggregate([
      { 
        $match: { 
          agent: agentObjectId,
          paymentDate: { $gte: startOfMonth, $lte: endOfMonth }
        } 
      },
      { 
        $group: { 
          _id: null, 
          total: { $sum: '$amountPaid' } 
        } 
      }
    ]);

    const monthlyCollection = monthlyPayments.length > 0 ? monthlyPayments[0].total : 0;

    // Calculate Collection trends for the last 6 months dynamically
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1); // Start of that month
    sixMonthsAgo.setHours(0, 0, 0, 0);

    // Calculate Collection trends for all 12 calendar months of the current year chronologically
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const endOfYear = new Date(now.getFullYear(), 11, 31, 23, 59, 59);

    const trends = await Payment.aggregate([
      {
        $match: {
          agent: agentObjectId,
          paymentDate: { $gte: startOfYear, $lte: endOfYear }
        }
      },
      {
        $group: {
          _id: {
            month: { $month: '$paymentDate' }
          },
          total: { $sum: '$amountPaid' }
        }
      }
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    let chartData = monthNames.map((name, index) => {
      const targetMonth = index + 1; // 1-indexed month
      const match = trends.find(t => t._id.month === targetMonth);
      return {
        name,
        collections: match ? match.total : 0
      };
    });

    // Check if there are any collections at all across the calendar months
    const totalYearCollections = chartData.reduce((sum, item) => sum + item.collections, 0);
    
    if (totalYearCollections > 0) {
      // Clean structure: Only show active collection months (hide empty 0 months)
      chartData = chartData.filter(item => item.collections > 0);
    }

    res.status(200).json({
      totalCustomers,
      totalPolicies,
      upcomingDue,
      overdue,
      monthlyCollection,
      chartData
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
};
