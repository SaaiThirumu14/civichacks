const mongoose = require('mongoose');

const districtMetricsSchema = new mongoose.Schema({
  state: { type: String, required: true },
  district: { type: String, required: true },
  population: { type: Number, required: true },
  infrastructure_index: { type: Number, required: true },
  vulnerability_index: { type: Number, required: true },
  current_investment: { type: Number, required: true },
  investment_needed: { type: Number, required: true },
});

module.exports = mongoose.model('DistrictMetrics', districtMetricsSchema);
