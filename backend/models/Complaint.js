const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, required: true },
  updated_at: { type: Date, default: Date.now },
  updated_by: { type: String, required: true }
});

const complaintSchema = new mongoose.Schema({
  request_id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  phone_number: { type: String, required: true },
  original_text: { type: String, required: true },
  translated_text: { type: String, required: true },
  detected_language: { type: String, required: true },
  category: { type: String, required: true },
  urgency: { type: String, required: true },
  urgency_numeric: { type: Number, required: true, default: 0 },
  summary: { type: String, required: true },
  location: {
    state: { type: String, required: true },
    district: { type: String, required: true },
    locality: { type: String }
  },
  source_channel: { type: String, default: 'web' },
  status: { 
    type: String, 
    enum: ['Received', 'In Review', 'In Progress', 'Resolved', 'Rejected'],
    default: 'Received'
  },
  status_history: [statusHistorySchema]
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('Complaint', complaintSchema);
