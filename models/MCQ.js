/**
 * MCQ Model
 * 
 * Represents a multiple choice question practice card for quizzes.
 */

const mongoose = require('mongoose');

const mcqSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true
    },
    options: {
      type: [String],
      required: [true, 'At least two options are required'],
      validate: [
        (val) => val.length >= 2,
        'Question must have at least 2 options'
      ]
    },
    correctOption: {
      type: Number,
      required: [true, 'Correct option index is required'],
      min: [0, 'Option index must be 0 or greater']
    },
    explanation: {
      type: String,
      trim: true
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject reference is required']
    },
    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      required: [true, 'Topic reference is required']
    }
  },
  {
    timestamps: true
  }
);

const MCQ = mongoose.model('MCQ', mcqSchema);

module.exports = MCQ;
