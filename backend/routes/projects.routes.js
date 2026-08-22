const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const requireAdmin = require('../middleware/adminAuth');

router.post('/', requireAdmin, async (req, res) => {
  try {
    const project = await Project.create({
      ...req.body,
      baseline_metrics: { ...req.body.baseline_metrics, captured_at: new Date() },
    });
    res.json(project);
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

router.patch('/:id/complete', requireAdmin, async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, {
      status: 'Completed',
      post_metrics: { ...req.body.post_metrics, captured_at: new Date() },
    }, { new: true });
    res.json(project);
  } catch (error) {
    console.error('Error completing project:', error);
    res.status(500).json({ error: 'Failed to complete project' });
  }
});

router.get('/', requireAdmin, async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

module.exports = router;
