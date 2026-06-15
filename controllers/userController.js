const User = require('../models/User');

// @desc  Get all users (admin)
// @route GET /api/users
const getAllUsers = async (req, res) => {
  try {
    const { role, isActive } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Create user (admin)
// @route POST /api/users
const createUser = async (req, res) => {
  try {
    const { name, email, password, role, phone, shiftStart, shiftEnd, graceTime, department, employeeId } = req.body;

    const existingUser = await User.findOne({ $or: [{ email }, { employeeId }] });
    if (existingUser) return res.status(400).json({ message: 'Email or Employee ID already exists' });

    const user = await User.create({
      name, email, password, role, phone,
      shiftStart: shiftStart || '09:00',
      shiftEnd: shiftEnd || '18:00',
      graceTime: graceTime || 15,
      department,
      employeeId: employeeId || `EMP${Date.now()}`,
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      employeeId: user.employeeId,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Update user (admin)
// @route PUT /api/users/:id
const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { name, email, role, phone, shiftStart, shiftEnd, graceTime, department, isActive, password } = req.body;

    user.name = name || user.name;
    user.email = email || user.email;
    user.role = role || user.role;
    user.phone = phone || user.phone;
    user.shiftStart = shiftStart || user.shiftStart;
    user.shiftEnd = shiftEnd || user.shiftEnd;
    user.graceTime = graceTime !== undefined ? graceTime : user.graceTime;
    user.department = department || user.department;
    user.isActive = isActive !== undefined ? isActive : user.isActive;
    if (password) user.password = password;

    const updated = await user.save();
    res.json({ _id: updated._id, name: updated.name, email: updated.email, role: updated.role });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Delete user (admin)
// @route DELETE /api/users/:id
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await user.deleteOne();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get single user
// @route GET /api/users/:id
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAllUsers, createUser, updateUser, deleteUser, getUserById };
