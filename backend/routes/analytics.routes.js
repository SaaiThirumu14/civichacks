const express = require('express');
const router = express.Router();
const requireAdmin = require('../middleware/adminAuth');
const DistrictMetrics = require('../models/DistrictMetrics');
const Complaint = require('../models/Complaint');
const { calculateDistrictPriority, calculateAllPriorities } = require('../services/priorityService');
const { askPolicymakerAssistant } = require('../services/aiServiceClient');

router.get('/dashboard/stats', requireAdmin, async (req, res) => {
  try {
    const total = await Complaint.countDocuments();
    const resolved = await Complaint.countDocuments({ status: 'Resolved' });
    const inProgress = await Complaint.countDocuments({ status: { $in: ['In Review', 'In Progress'] } });
    
    const categoryStats = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    
    const urgencyStats = await Complaint.aggregate([
      { $group: { _id: '$urgency', count: { $sum: 1 } } }
    ]);

    // Extended Analytics
    const languageDistribution = await Complaint.aggregate([
      { $group: { _id: '$detected_language', count: { $sum: 1 } } }
    ]);

    const statusBreakdown = await Complaint.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const timeSeries = await Complaint.aggregate([
      { $match: { created_at: { $gte: sevenDaysAgo } } },
      { 
        $group: { 
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$created_at' } }, 
          count: { $sum: 1 } 
        } 
      },
      { $sort: { '_id': 1 } }
    ]);

    res.json({
      total,
      resolved,
      inProgress,
      byCategory: categoryStats,
      byUrgency: urgencyStats,
      languageDistribution,
      statusBreakdown,
      timeSeries
    });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

router.get('/hotspots', requireAdmin, async (req, res) => {
  try {
    const results = await calculateAllPriorities();
    results.sort((a, b) => b.priority_score - a.priority_score);
    res.json(results.slice(0, 20));
  } catch (error) {
    console.error('Error fetching hotspots:', error);
    res.status(500).json({ error: 'Server error fetching hotspots' });
  }
});

router.get('/recommendations/:state/:district', requireAdmin, async (req, res) => {
  try {
    const { state, district } = req.params;
    const priority = await calculateDistrictPriority(state, district);
    
    if (!priority) {
       return res.status(404).json({ error: 'District not found' });
    }

    const mockRecommendation = {
      recommended_project: `Develop improved road and water infrastructure for ${district}`,
      rationale: `Based on priority score of ${priority.priority_score}, addressing infrastructure gaps is essential.`,
      estimated_beneficiaries: Math.floor(Math.random() * 50000) + 10000
    };
    
    res.json({
      ...mockRecommendation,
      disclaimer: 'AI recommendations are decision-support outputs and do not replace authorized government decision-making.'
    });
  } catch (error) {
    console.error('Error fetching recommendation:', error);
    res.status(500).json({ error: 'Server error fetching recommendation' });
  }
});

router.post('/assistant', requireAdmin, async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }

    // Gather context data for the AI
    // We will limit this to aggregate data or top metrics so we don't blow up the context window.
    const districtMetrics = await DistrictMetrics.find().lean();
    
    // Get aggregate complaint counts by district and category
    const complaintStats = await Complaint.aggregate([
      { 
        $group: { 
          _id: { state: "$location.state", district: "$location.district", category: "$category" },
          count: { $sum: 1 }
        }
      }
    ]);

    const contextData = {
      district_metrics: districtMetrics,
      complaint_statistics: complaintStats
    };

    const answer = await askPolicymakerAssistant(question, contextData);
    res.json({ answer });

  } catch (error) {
    console.error('Error in AI assistant:', error);
    res.status(500).json({ error: 'Failed to generate answer from AI assistant' });
  }
});

router.get('/public-stats', async (req, res) => {
  try {
    const total = await Complaint.countDocuments();
    const resolved = await Complaint.countDocuments({ status: 'Resolved' });
    
    const categoryStats = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 3 }
    ]);
    
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const timeSeries = await Complaint.aggregate([
      { $match: { created_at: { $gte: sevenDaysAgo } } },
      { 
        $group: { 
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$created_at' } }, 
          count: { $sum: 1 } 
        } 
      },
      { $sort: { '_id': 1 } }
    ]);

    res.json({
      total_requests: total,
      resolved_requests: resolved,
      top_categories: categoryStats,
      timeSeries
    });
  } catch (err) {
    console.error('Public analytics error:', err);
    res.status(500).json({ error: 'Failed to fetch public analytics' });
  }
});

module.exports = router;
