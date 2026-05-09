const express = require('express');
const { protect } = require('../middleware/auth');
const { getAIResponse, summarizeText, generateQuizFromText } = require('../utils/openai');
const router = express.Router();

// @route   POST /api/ai/chat
// @desc    Chat with AI tutor
router.post('/chat', protect, async (req, res) => {
  try {
    const { message } = req.body;
    const response = await getAIResponse(message);
    res.json({ response });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/ai/summarize
// @desc    Summarize text
router.post('/summarize', protect, async (req, res) => {
  try {
    const { text } = req.body;
    const summary = await summarizeText(text);
    res.json({ summary });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/ai/generate-quiz
// @desc    Generate quiz from text
router.post('/generate-quiz', protect, async (req, res) => {
  try {
    const { text } = req.body;
    const questions = await generateQuizFromText(text);
    res.json({ questions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
