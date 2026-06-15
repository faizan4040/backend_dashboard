const express = require('express');
const router = express.Router();
const { getAllUsers, createUser, updateUser, deleteUser, getUserById } = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/').get(adminOnly, getAllUsers).post(adminOnly, createUser);
router.route('/:id').get(getUserById).put(adminOnly, updateUser).delete(adminOnly, deleteUser);

module.exports = router;
