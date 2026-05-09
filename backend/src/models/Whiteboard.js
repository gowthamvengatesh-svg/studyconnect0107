const mongoose = require('mongoose');

const whiteboardSchema = new mongoose.Schema({
  roomId: { type: String, required: true, unique: true },
  group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group' },
  paths: { type: Array, default: [] },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Whiteboard', whiteboardSchema);
