const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  state: { type: String, required: true },
  district: { type: String, required: true },
  title: { type: String, required: true },
  category: { type: String, required: true },
  linked_recommendation_id: { type: String },
  status: { type: String, default: 'Planned', enum: ['Planned', 'In Progress', 'Completed'] },
  baseline_metrics: {
    infrastructure_index: Number,
    complaint_count: Number,
    captured_at: Date,
  },
  post_metrics: {
    infrastructure_index: Number,
    complaint_count: Number,
    captured_at: Date,
  },
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);
