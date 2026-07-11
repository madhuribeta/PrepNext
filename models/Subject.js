/**
 * Subject Model
 * 
 * Represents a study subject (e.g., Embedded Systems, VLSI Design).
 */

const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      unique: true,
      trim: true
    },
    code: {
      type: String,
      required: [true, 'Subject code is required'],
      unique: true,
      trim: true,
      uppercase: true
    },
    description: {
      type: String,
      required: [true, 'Subject description is required']
    },
    icon: {
      type: String,
      default: 'bi-journal-bookmark-fill' // Default Bootstrap icon
    }
  },
  {
    timestamps: true
  }
);

const Subject = mongoose.model('Subject', subjectSchema);

module.exports = Subject;
