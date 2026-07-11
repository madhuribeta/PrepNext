/**
 * Topic Model
 * 
 * Represents a module/topic under a Subject (e.g., ARM Cortex-M3 under Embedded Systems).
 */

const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Topic name is required'],
      trim: true
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject reference is required']
    },
    description: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Ensure topic names are unique per subject
topicSchema.index({ name: 1, subject: 1 }, { unique: true });

const Topic = mongoose.model('Topic', topicSchema);

module.exports = Topic;
