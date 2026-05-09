const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  examDate: { type: Date, required: true },
  topics: [{ type: String }],
  hoursPerDay: { type: Number, default: 4 },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  schedule: [{
    day: Number,
    topic: String,
    theoryHours: Number,
    practiceHours: Number,
    notes: String
  }]
}, { timestamps: true });

module.exports = mongoose.model('StudyPlan', planSchema);
