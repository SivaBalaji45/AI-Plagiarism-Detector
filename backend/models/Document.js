/**
 * Document.js
 * MongoDB schema for storing reference documents (corpus).
 */

const mongoose = require('mongoose');

const DocumentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    source: {
      type: String,
      default: 'User Upload',
    },
    category: {
      type: String,
      enum: ['academic', 'article', 'book', 'website', 'student_submission', 'other'],
      default: 'other',
    },
    wordCount: {
      type: Number,
    },
    uploadedBy: {
      type: String,
      default: 'system',
    },
  },
  {
    timestamps: true,
  }
);

// Auto-set word count before saving
DocumentSchema.pre('save', function (next) {
  if (this.content) {
    this.wordCount = this.content.split(/\s+/).length;
  }
  next();
});

// Text index for quick search
DocumentSchema.index({ title: 'text', content: 'text' });

module.exports = mongoose.model('Document', DocumentSchema);
