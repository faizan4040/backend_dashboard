const express = require('express');
const router = express.Router();
const { getAdminDashboard, getEmployeeDashboard } = require('../controllers/dashboardController');
const { protect, supervisorOrAdmin } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/admin', supervisorOrAdmin, getAdminDashboard);
router.get('/employee', getEmployeeDashboard);

module.exports = router;
