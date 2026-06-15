const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    email: { type: String, lowercase: true },
    address: { type: String },
    source: { type: String, default: 'manual' }, // manual, csv
    product: { type: String },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    assignedAt: { type: Date },
    status: {
      type: String,
      enum: [
        'new',
        'open',
        'interested',
        'not_interested',
        'callback',
        'switch_off',
        'wrong_number',
        'not_reachable',
        'converted',
      ],
      default: 'new',
    },
    remarks: { type: String },
    callbackDate: { type: Date },
    callHistory: [
      {
        status: String,
        remarks: String,
        calledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        calledAt: { type: Date, default: Date.now },
      },
    ],
    isUpdated: { type: Boolean, default: false },
    updatedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lead', leadSchema);
