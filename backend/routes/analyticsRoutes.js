const express = require('express');
const { getAdminStats } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');
const { superAdmin } = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/', protect, superAdmin, getAdminStats);

module.exports = router;
