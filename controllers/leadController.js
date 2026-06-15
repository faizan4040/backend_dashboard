const Lead = require('../models/Lead');
const User = require('../models/User');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');

// @desc  Get all leads (admin) or assigned leads (employee)
// @route GET /api/leads
const getLeads = async (req, res) => {
  try {
    const { status, assignedTo, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (req.user.role === 'employee') {
      filter.assignedTo = req.user._id;
    } else {
      if (assignedTo) filter.assignedTo = assignedTo;
    }

    if (status) filter.status = status;

    const skip = (page - 1) * limit;
    const leads = await Lead.find(filter)
      .populate('assignedTo', 'name employeeId')
      .populate('assignedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Lead.countDocuments(filter);
    res.json({ leads, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Add single lead (admin)
// @route POST /api/leads
const addLead = async (req, res) => {
  try {
    const { name, phone, email, address, product, assignedTo } = req.body;
    if (!name || !phone) return res.status(400).json({ message: 'Name and phone are required' });

    const lead = await Lead.create({
      name, phone, email, address, product,
      assignedTo: assignedTo || null,
      assignedBy: assignedTo ? req.user._id : null,
      assignedAt: assignedTo ? new Date() : null,
      source: 'manual',
    });

    res.status(201).json(lead);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Upload CSV leads (admin)
// @route POST /api/leads/upload
const uploadLeads = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const results = [];
    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on('data', (row) => {
        if (row.name && row.phone) {
          results.push({
            name: row.name?.trim(),
            phone: row.phone?.trim(),
            email: row.email?.trim() || '',
            address: row.address?.trim() || '',
            product: row.product?.trim() || '',
            source: 'csv',
          });
        }
      })
      .on('end', async () => {
        try {
          const inserted = await Lead.insertMany(results, { ordered: false });
          fs.unlinkSync(req.file.path); // cleanup
          res.json({ message: `${inserted.length} leads uploaded successfully` });
        } catch (err) {
          res.status(500).json({ message: 'Error saving leads', error: err.message });
        }
      });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Assign lead to employee (admin)
// @route PUT /api/leads/:id/assign
const assignLead = async (req, res) => {
  try {
    const { employeeId } = req.body;
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: 'Lead not found' });

    const employee = await User.findById(employeeId);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    lead.assignedTo = employeeId;
    lead.assignedBy = req.user._id;
    lead.assignedAt = new Date();
    await lead.save();

    res.json(lead);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Update lead status / call disposition (employee)
// @route PUT /api/leads/:id/disposition
const updateDisposition = async (req, res) => {
  try {
    const { status, remarks, callbackDate } = req.body;
    const lead = await Lead.findById(req.params.id);

    if (!lead) return res.status(404).json({ message: 'Lead not found' });

    // Employees can only update their assigned leads
    if (req.user.role === 'employee' && String(lead.assignedTo) !== String(req.user._id))
      return res.status(403).json({ message: 'Not authorized to update this lead' });

    // Add to call history
    lead.callHistory.push({
      status,
      remarks,
      calledBy: req.user._id,
      calledAt: new Date(),
    });

    lead.status = status;
    lead.remarks = remarks;
    lead.isUpdated = true;
    lead.updatedAt = new Date();
    if (callbackDate) lead.callbackDate = new Date(callbackDate);

    await lead.save();
    res.json(lead);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get single lead
// @route GET /api/leads/:id
const getLeadById = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('assignedTo', 'name employeeId phone')
      .populate('assignedBy', 'name')
      .populate('callHistory.calledBy', 'name');

    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json(lead);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Delete lead (admin)
// @route DELETE /api/leads/:id
const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    await lead.deleteOne();
    res.json({ message: 'Lead deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getLeads, addLead, uploadLeads, assignLead, updateDisposition, getLeadById, deleteLead };
