const User = require('../models/User');
const Lead = require('../models/Lead');
const Attendance = require('../models/Attendance');
const moment = require('moment');

// @desc  Admin dashboard stats
// @route GET /api/dashboard/admin
const getAdminDashboard = async (req, res) => {
  try {
    const today = moment().format('YYYY-MM-DD');

    const totalEmployees = await User.countDocuments({ role: 'employee', isActive: true });
    const presentToday = await Attendance.countDocuments({
      date: today,
      status: { $in: ['present', 'late'] },
    });
    const totalLeads = await Lead.countDocuments();
    const updatedLeads = await Lead.countDocuments({ isUpdated: true });
    const unassignedLeads = await Lead.countDocuments({ assignedTo: null });
    const todayUpdatedLeads = await Lead.countDocuments({
      updatedAt: {
        $gte: moment().startOf('day').toDate(),
        $lte: moment().endOf('day').toDate(),
      },
    });

    // Status breakdown
    const statusBreakdown = await Lead.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({
      totalEmployees,
      presentToday,
      absentToday: totalEmployees - presentToday,
      totalLeads,
      updatedLeads,
      todayUpdatedLeads,
      unassignedLeads,
      statusBreakdown,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Employee dashboard stats
// @route GET /api/dashboard/employee
const getEmployeeDashboard = async (req, res) => {
  try {
    const today = moment().format('YYYY-MM-DD');
    const user = req.user;

    const todayAttendance = await Attendance.findOne({ employee: user._id, date: today });
    const assignedLeads = await Lead.countDocuments({ assignedTo: user._id });
    const updatedLeads = await Lead.countDocuments({ assignedTo: user._id, isUpdated: true });
    const pendingLeads = await Lead.countDocuments({
      assignedTo: user._id,
      status: { $in: ['new', 'open', 'callback'] },
    });

    res.json({
      todayAttendance,
      shiftStart: user.shiftStart,
      shiftEnd: user.shiftEnd,
      assignedLeads,
      updatedLeads,
      pendingLeads,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAdminDashboard, getEmployeeDashboard };
