const express = require('express');
const StudyPlan = require('../models/StudyPlan');
const { generateStudyPlan } = require('../utils/openai');
const { protect } = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/plans
// @desc    Get user's study plans
router.get('/', protect, async (req, res) => {
  try {
    const plans = await StudyPlan.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/plans
// @desc    Create study plan
router.post('/', protect, async (req, res) => {
  try {
    const { subject, examDate, topics, hoursPerDay, difficulty } = req.body;
    const topicList = topics.split(',').map(t => t.trim()).filter(t => t);
    
    // Generate schedule with AI
    let schedule = await generateStudyPlan(subject, topics, examDate, hoursPerDay, difficulty);
    
    // Fallback to manual algorithm if AI fails or offline
    if (!schedule || schedule.length === 0) {
      const daysUntilExam = Math.ceil((new Date(examDate) - new Date()) / (1000 * 60 * 60 * 24));
      schedule = [];
      
      let day = 1;
    topicList.forEach((topic, idx) => {
      const theoryHours = Math.floor(hoursPerDay / 2);
      const practiceHours = Math.ceil(hoursPerDay / 2);
      schedule.push({
        day: day++,
        topic,
        theoryHours,
        practiceHours,
        notes: idx === topicList.length - 1 ? 'Review and practice' : 'Learn fundamentals'
      });
    });
    
    // Add revision day
    if (daysUntilExam > topicList.length) {
      schedule.push({
        day: day++,
        topic: 'Revision',
        theoryHours: Math.floor(hoursPerDay / 2),
        practiceHours: Math.ceil(hoursPerDay / 2),
        notes: 'Review all topics, focus on weak areas'
      });
    }
    
      // Add mock test day
      if (daysUntilExam > topicList.length + 1) {
        schedule.push({
          day: day++,
          topic: 'Mock Test',
          theoryHours: 0,
          practiceHours: hoursPerDay,
          notes: 'Full syllabus test and formula review'
        });
      }
    }
    
    const plan = await StudyPlan.create({
      user: req.user._id,
      subject,
      examDate,
      topics: topicList,
      hoursPerDay,
      difficulty,
      schedule
    });
    
    res.status(201).json(plan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/plans/:id
// @desc    Delete study plan
router.delete('/:id', protect, async (req, res) => {
  try {
    const plan = await StudyPlan.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!plan) return res.status(404).json({ message: 'Plan not found' });
    res.json({ message: 'Plan deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
