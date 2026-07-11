/**
 * Topic Controller
 * 
 * Manages operations on Topics: fetching details, resources (Notes, Q&As, Books, Videos).
 */

const Topic = require('../models/Topic');
const Resource = require('../models/Resource');
const MCQ = require('../models/MCQ');

/**
 * @desc    Get topic by ID including all associated resources and MCQ count
 * @route   GET /api/topics/:id
 * @access  Private
 */
const getTopicById = async (req, res, next) => {
  try {
    const topic = await Topic.findById(req.params.id).populate('subject', 'name code');

    if (!topic) {
      return res.status(404).json({
        success: false,
        message: 'Topic not found'
      });
    }

    // Fetch related materials
    const resources = await Resource.find({ topic: topic._id }).lean();
    const mcqs = await MCQ.find({ topic: topic._id }).lean();

    // Group resources by type for structured front-end injection
    const media = {
      notes: resources.filter((r) => r.type === 'note'),
      questions: resources.filter((r) => r.type === 'question'),
      long_answers: resources.filter((r) => r.type === 'long_answer'),
      short_answers: resources.filter((r) => r.type === 'short_answer'),
      papers: resources.filter((r) => r.type === 'paper'),
      books: resources.filter((r) => r.type === 'book'),
      videos: resources.filter((r) => r.type === 'video'),
      mcqCount: mcqs.length
    };

    res.status(200).json({
      success: true,
      data: {
        topic,
        resources: media
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTopicById
};
