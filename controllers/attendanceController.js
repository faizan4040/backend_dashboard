const Attendance = require('../models/Attendance');
const User = require('../models/User');
const moment = require('moment');

// Helper: convert HH:MM to minutes
const timeToMinutes = (time) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

// @desc  Punch In
// @route POST /api/attendance/punch-in
const punchIn = async (req, res) => {
  try {
    const today = moment().format('YYYY-MM-DD');
    const user = await User.findById(req.user._id);

    // Check if already punched in today
    const existing = await Attendance.findOne({ employee: req.user._id, date: today });
    if (existing && existing.punchIn)
      return res.status(400).json({ message: 'Already punched in today' });

    const now = moment();
    const shiftStartMins = timeToMinutes(user.shiftStart);
    const currentMins = now.hours() * 60 + now.minutes();
    const graceEnd = shiftStartMins + (user.graceTime || 15);

    let isLate = false;
    let lateBy = 0;
    let status = 'present';

    if (currentMins > graceEnd) {
      isLate = true;
      lateBy = currentMins - shiftStartMins;
      status = 'late';
    }

    if (existing) {
      existing.punchIn = now.toDate();
      existing.status = status;
      existing.isLate = isLate;
      existing.lateBy = lateBy;
      existing.shiftStart = user.shiftStart;
      existing.shiftEnd = user.shiftEnd;
      await existing.save();
      return res.json(existing);
    }

    const attendance = await Attendance.create({
      employee: req.user._id,
      date: today,
      punchIn: now.toDate(),
      status,
      isLate,
      lateBy,
      shiftStart: user.shiftStart,
      shiftEnd: user.shiftEnd,
    });

    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Punch Out
// @route POST /api/attendance/punch-out
const punchOut = async (req, res) => {
  try {
    const today = moment().format('YYYY-MM-DD');
    const attendance = await Attendance.findOne({ employee: req.user._id, date: today });

    if (!attendance || !attendance.punchIn)
      return res.status(400).json({ message: 'You have not punched in today' });

    if (attendance.punchOut)
      return res.status(400).json({ message: 'Already punched out today' });

    const now = moment();
    const punchInTime = moment(attendance.punchIn);
    const workingMinutes = now.diff(punchInTime, 'minutes');

    attendance.punchOut = now.toDate();
    attendance.workingHours = workingMinutes;
    if (workingMinutes < 240) attendance.status = 'half-day';

    await attendance.save();
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get today's attendance for current user
// @route GET /api/attendance/today
const getTodayAttendance = async (req, res) => {
  try {
    const today = moment().format('YYYY-MM-DD');
    const attendance = await Attendance.findOne({ employee: req.user._id, date: today });
    res.json(attendance || null);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get attendance history for current user
// @route GET /api/attendance/history
const getAttendanceHistory = async (req, res) => {
  try {
    const { month, year, employeeId } = req.query;
    const filter = {};

    // Admin/supervisor can see others
    if (employeeId && ['admin', 'supervisor'].includes(req.user.role)) {
      filter.employee = employeeId;
    } else {
      filter.employee = req.user._id;
    }

    if (month && year) {
      const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
      const endDate = moment(startDate).endOf('month').format('YYYY-MM-DD');
      filter.date = { $gte: startDate, $lte: endDate };
    }

    const history = await Attendance.find(filter)
      .populate('employee', 'name employeeId')
      .sort({ date: -1 });

    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get all employees attendance for today (admin/supervisor)
// @route GET /api/attendance/all-today
const getAllTodayAttendance = async (req, res) => {
  try {
    const today = moment().format('YYYY-MM-DD');
    const attendance = await Attendance.find({ date: today })
      .populate('employee', 'name email employeeId department');
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { punchIn, punchOut, getTodayAttendance, getAttendanceHistory, getAllTodayAttendance };
