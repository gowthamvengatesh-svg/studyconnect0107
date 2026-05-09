const express = require('express');
const Group = require('../models/Group');
const { protect } = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/groups
// @desc    Get all study groups
router.get('/', protect, async (req, res) => {
  try {
    const groups = await Group.find().populate('members', 'name email');
    res.json(groups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/groups
// @desc    Create a new study group
router.post('/', protect, async (req, res) => {
  try {
    const { name, subject, description, icon, color } = req.body;
    
    const group = await Group.create({
      name,
      subject,
      description,
      icon,
      color,
      creator: req.user._id,
      members: [req.user._id]
    });
    
    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/groups/:id
// @desc    Get group by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id).populate('members', 'name email');
    if (!group) return res.status(404).json({ message: 'Group not found' });
    res.json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/groups/:id/join
// @desc    Join a group
router.post('/:id/join', protect, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });
    
    if (group.members.includes(req.user._id)) {
      return res.status(400).json({ message: 'Already a member' });
    }
    
    group.members.push(req.user._id);
    await group.save();
    
    res.json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
