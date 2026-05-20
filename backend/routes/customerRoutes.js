const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} = require('../controllers/customerController');
const { protect } = require('../middleware/authMiddleware');

// multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${unique}${ext}`);
  }
});
const upload = multer({ storage });

router.route('/').get(protect, getCustomers).post(protect, upload.single('photo'), createCustomer);
router
  .route('/:id')
  .get(protect, getCustomer)
  .put(protect, upload.single('photo'), updateCustomer)
  .delete(protect, deleteCustomer);

module.exports = router;
