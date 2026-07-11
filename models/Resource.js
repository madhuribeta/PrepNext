/**
 * Resource Model
 * 
 * Represents study materials belonging to a topic/subject.
 * Types: notes, question (important Qs), long_answer, short_answer, paper, book, video
 */

const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Resource title is required'],
      trim: true
    },
    type: {
      type: String,
      required: [true, 'Resource type is required'],
      enum: [
        'note',          // Lecture notes PDF
        'question',      // Important question header
        'long_answer',   // Long detailed answer
        'short_answer',  // Short brief answer
        'paper',         // Previous Year Papers
        'book',          // Textbook References
        'video'          // YouTube Video Tutorial URLs
      ]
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
    },
    fileUrl: {
      type: String, // Path for uploaded notes/papers (Multer upload)
      trim: true
    },
    url: {
      type: String, // Path for youtube link or book link
      trim: true
    },
    content: {
      type: String // Markdown/Text content for answers or question texts
    },
    details: {
      type: String // Metadata details like author, edition, paper year, marks, etc.
    }
  },
  {
    timestamps: true
  }
);

const Resource = mongoose.model('Resource', resourceSchema);

module.exports = Resource;
