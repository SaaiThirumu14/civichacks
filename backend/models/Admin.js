const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password_hash: { type: String, required: true }
}, { timestamps: { createdAt: 'created_at' } });

module.exports = mongoose.model('Admin', adminSchema);
