const express = require('express');
const router = express.Router();
const {
  punchIn, punchOut, getTodayAttendance, getAttendanceHistory, getAllTodayAttendance
} = require('../controllers/attendanceController');
const { protect, supervisorOrAdmin } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/punch-in', punchIn);
router.post('/punch-out', punchOut);
router.get('/today', getTodayAttendance);
router.get('/history', getAttendanceHistory);
router.get('/all-today', supervisorOrAdmin, getAllTodayAttendance);

module.exports = router;
