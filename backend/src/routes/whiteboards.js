const express = require('express');
const Whiteboard = require('../models/Whiteboard');
const Group = require('../models/Group');
const { protect } = require('../middleware/auth');

const router = express.Router();

const ensureBoardAccess = async (roomId, user) => {
  const group = await Group.findById(roomId);
  if (group) {
    if (!group.members.some((member) => member.equals(user._id))) {
      const error = new Error('Not authorized to access this board');
      error.status = 403;
      throw error;
    }
    return group;
  }
  return null;
};

// @route   GET /api/whiteboards/:roomId
// @desc    Get whiteboard data for a room
router.get('/:roomId', protect, async (req, res) => {
  try {
    await ensureBoardAccess(req.params.roomId, req.user);

    const whiteboard = await Whiteboard.findOne({ roomId: req.params.roomId });
    if (!whiteboard) return res.status(404).json({ message: 'Board not found' });

    res.json(whiteboard);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
});

// @route   PUT /api/whiteboards/:roomId
// @desc    Save whiteboard data for a room
router.put('/:roomId', protect, async (req, res) => {
  try {
    const { paths } = req.body;
    if (!Array.isArray(paths)) {
      return res.status(400).json({ message: 'Board paths must be an array' });
    }

    const group = await ensureBoardAccess(req.params.roomId, req.user);

    let whiteboard = await Whiteboard.findOne({ roomId: req.params.roomId });
    if (!whiteboard) {
      whiteboard = await Whiteboard.create({
        roomId: req.params.roomId,
        group: group?._id,
        paths,
        updatedBy: req.user._id
      });
    } else {
      whiteboard.paths = paths;
      whiteboard.updatedBy = req.user._id;
      await whiteboard.save();
    }

    res.json(whiteboard);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
});

module.exports = router;
