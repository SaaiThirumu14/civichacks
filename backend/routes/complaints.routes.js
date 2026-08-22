const express = require('express');
const { v4: uuidv4 } = require('uuid');
const Complaint = require('../models/Complaint');
const { classifyRequest } = require('../services/aiServiceClient');
const requireAdmin = require('../middleware/adminAuth');

const router = express.Router();

// 1. Citizen submits a new complaint
router.post('/', async (req, res) => {
  try {
    const { name, phone_number, citizen_text, language, state, district, location } = req.body;

    if (!citizen_text || !name || !phone_number) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const aiResult = await classifyRequest(citizen_text);

    const newComplaint = new Complaint({
      request_id: uuidv4(),
      name,
      phone_number,
      state,
      district,
      location,
      original_text: citizen_text,
      translated_text: aiResult.translated_text || 'Translation unavailable',
      detected_language: aiResult.detected_language || 'en',
      category: aiResult.category || 'Other',
      urgency: aiResult.urgency || 'Medium',
      summary: aiResult.summary || 'Summary unavailable',
      status_history: [{ status: 'Received', updated_by: 'system' }]
    });

    await newComplaint.save();
    res.status(201).json(newComplaint);
  } catch (err) {
    console.error('Submission error:', err);
    res.status(500).json({ error: 'Failed to process request' });
  }
});

// 2. Citizen lookup by phone number
router.get('/phone/:phone_number', async (req, res) => {
  try {
    const complaints = await Complaint.find({ phone_number: req.params.phone_number }).sort({ created_at: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch complaints' });
  }
});

// 3. Admin view all complaints
router.get('/admin', requireAdmin, async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ created_at: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch complaints' });
  }
});

// 4. Admin update complaint status
router.patch('/admin/:id/status', requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Received', 'In Review', 'In Progress', 'Resolved', 'Rejected'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ error: 'Complaint not found' });

    complaint.status = status;
    complaint.status_history.push({
      status,
      updated_by: req.admin.username
    });

    await complaint.save();
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

module.exports = router;
