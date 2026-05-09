const express = require('express');
const Quiz = require('../models/Quiz');
const { protect } = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/quizzes
// @desc    Get all quizzes
router.get('/', protect, async (req, res) => {
  try {
    const quizzes = await Quiz.find()
      .populate('creator', 'name')
      .sort({ createdAt: -1 });
    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/quizzes
// @desc    Create a quiz
router.post('/', protect, async (req, res) => {
  try {
    const { title, subject, difficulty, questions, groupId } = req.body;
    const quiz = await Quiz.create({
      title, subject, difficulty, questions,
      creator: req.user._id,
      group: groupId || null
    });
    await quiz.populate('creator', 'name');
    res.status(201).json(quiz);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/quizzes/:id/attempt
// @desc    Record quiz attempt
router.post('/:id/attempt', protect, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    quiz.attempts += 1;
    await quiz.save();
    res.json(quiz);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
