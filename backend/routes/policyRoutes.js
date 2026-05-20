const express = require('express');
const router = express.Router();
const {
  getPolicies,
  getPolicy,
  createPolicy,
  updatePolicy,
  deletePolicy,
  getUpcomingDue
} = require('../controllers/policyController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getPolicies).post(protect, createPolicy);
router.route('/upcoming').get(protect, getUpcomingDue);
router
  .route('/:id')
  .get(protect, getPolicy)
  .put(protect, updatePolicy)
  .delete(protect, deletePolicy);

module.exports = router;
