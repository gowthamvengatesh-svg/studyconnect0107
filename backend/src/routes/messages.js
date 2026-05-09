const express = require('express');
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/messages/:groupId
// @desc    Get all messages for a group
router.get('/:groupId', protect, async (req, res) => {
  try {
    const messages = await Message.find({ group: req.params.groupId })
      .populate('sender', 'name')
      .sort({ createdAt: 1 });
      
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/messages
// @desc    Save a new message
router.post('/', protect, async (req, res) => {
  try {
    const { content, groupId, file, fileName } = req.body;
    
    const message = await Message.create({
      sender: req.user._id,
      group: groupId,
      content: content || '',
      file,
      fileName,
      type: file ? 'file' : 'text'
    });
    
    const populatedMessage = await Message.findById(message._id).populate('sender', 'name');
    
    res.status(201).json(populatedMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
