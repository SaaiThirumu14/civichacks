const Complaint = require('../models/Complaint');
const DistrictMetrics = require('../models/DistrictMetrics');

function normalize(value, min, max) {
  if (max === min) return 0;
  const pct = ((value - min) / (max - min)) * 100;
  return Math.max(0, Math.min(100, pct));
}

async function calculateDistrictPriority(state, district) {
  const demandCount = await Complaint.countDocuments({
    'location.state': state,
    'location.district': district,
  });

  const metrics = await DistrictMetrics.findOne({ state, district });
  if (!metrics) return null;

  const infrastructureGapScore = 100 - metrics.infrastructure_index;
  const populationImpactScore = normalize(metrics.population, 0, 5000000);
  const vulnerabilityScore = metrics.vulnerability_index;
  const investmentGapScore = normalize(
    metrics.investment_needed - metrics.current_investment,
    0,
    metrics.investment_needed
  );
  
  // Normalize demand score (e.g., assuming max demand in a district is 200 for now)
  const demandScore = normalize(demandCount, 0, 200);

  const priorityScore =
    demandScore * 0.30 +
    infrastructureGapScore * 0.25 +
    populationImpactScore * 0.20 +
    vulnerabilityScore * 0.15 +
    investmentGapScore * 0.10;

  return {
    state,
    district,
    priority_score: Math.round(priorityScore),
    components: {
      demandScore: Math.round(demandScore),
      infrastructureGapScore: Math.round(infrastructureGapScore),
      populationImpactScore: Math.round(populationImpactScore),
      vulnerabilityScore: Math.round(vulnerabilityScore),
      investmentGapScore: Math.round(investmentGapScore),
    },
  };
}

async function calculateAllPriorities() {
  // Get all complaint counts in one query
  const complaintStats = await Complaint.aggregate([
    {
      $group: {
        _id: { state: "$location.state", district: "$location.district" },
        count: { $sum: 1 }
      }
    }
  ]);
  
  // Build a map for fast lookup
  const demandMap = {};
  for (const stat of complaintStats) {
    if (stat._id.state && stat._id.district) {
      demandMap[`${stat._id.state}-${stat._id.district}`] = stat.count;
    }
  }

  // Get all metrics in one query
  const allMetrics = await DistrictMetrics.find().lean();
  
  const results = [];
  for (const metrics of allMetrics) {
    const demandCount = demandMap[`${metrics.state}-${metrics.district}`] || 0;

    const infrastructureGapScore = 100 - metrics.infrastructure_index;
    const populationImpactScore = normalize(metrics.population, 0, 5000000);
    const vulnerabilityScore = metrics.vulnerability_index;
    const investmentGapScore = normalize(
      metrics.investment_needed - metrics.current_investment,
      0,
      metrics.investment_needed
    );
    
    const demandScore = normalize(demandCount, 0, 200);

    const priorityScore =
      demandScore * 0.30 +
      infrastructureGapScore * 0.25 +
      populationImpactScore * 0.20 +
      vulnerabilityScore * 0.15 +
      investmentGapScore * 0.10;

    results.push({
      state: metrics.state,
      district: metrics.district,
      priority_score: Math.round(priorityScore),
      components: {
        demandScore: Math.round(demandScore),
        infrastructureGapScore: Math.round(infrastructureGapScore),
        populationImpactScore: Math.round(populationImpactScore),
        vulnerabilityScore: Math.round(vulnerabilityScore),
        investmentGapScore: Math.round(investmentGapScore),
      },
    });
  }

  return results;
}

module.exports = { calculateDistrictPriority, calculateAllPriorities };
