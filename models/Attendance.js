const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: { type: String, required: true }, // YYYY-MM-DD
    punchIn: { type: Date },
    punchOut: { type: Date },
    status: {
      type: String,
      enum: ['present', 'absent', 'late', 'half-day', 'on-leave'],
      default: 'absent',
    },
    workingHours: { type: Number, default: 0 }, // in minutes
    isLate: { type: Boolean, default: false },
    lateBy: { type: Number, default: 0 }, // minutes late
    remarks: { type: String },
    shiftStart: { type: String },
    shiftEnd: { type: String },
  },
  { timestamps: true }
);

// Compound index to prevent duplicate attendance per day per employee
attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
