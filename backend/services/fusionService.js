const Complaint = require('../models/Complaint');

async function getDistrictComplaintSummary() {
  return Complaint.aggregate([
    {
      $group: {
        _id: { state: '$location.state', district: '$location.district', category: '$category' },
        count: { $sum: 1 },
        avgUrgencyScore: { $avg: '$urgency_numeric' },
      },
    },
    {
      $group: {
        _id: { state: '$_id.state', district: '$_id.district' },
        total_complaints: { $sum: '$count' },
        by_category: {
          $push: { category: '$_id.category', count: '$count' },
        },
      },
    },
  ]);
}

module.exports = { getDistrictComplaintSummary };
