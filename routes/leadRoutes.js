const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  getLeads, addLead, uploadLeads, assignLead, updateDisposition, getLeadById, deleteLead
} = require('../controllers/leadController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Multer setup for CSV
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `leads_${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv'))
      cb(null, true);
    else cb(new Error('Only CSV files allowed'), false);
  },
});

// Make uploads folder
const fs = require('fs');
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

router.use(protect);

router.route('/').get(getLeads).post(adminOnly, addLead);
router.post('/upload', adminOnly, upload.single('file'), uploadLeads);
router.put('/:id/assign', adminOnly, assignLead);
router.put('/:id/disposition', updateDisposition);
router.route('/:id').get(getLeadById).delete(adminOnly, deleteLead);

module.exports = router;
