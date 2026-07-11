/**
 * Search Controller
 * 
 * Handles global search queries.
 * Users can search: Subjects, Topics, Resources (Questions, Notes, etc.)
 */

const Subject = require('../models/Subject');
const Topic = require('../models/Topic');
const Resource = require('../models/Resource');

/**
 * @desc    Global keyword search across subjects, topics, and resources
 * @route   GET /api/search
 * @access  Private
 */
const globalSearch = async (req, res, next) => {
  try {
    const query = req.query.q;

    if (!query || query.trim() === '') {
      return res.status(200).json({
        success: true,
        data: {
          subjects: [],
          topics: [],
          resources: []
        }
      });
    }

    const searchRegex = new RegExp(query, 'i');

    // 1. Search Subjects
    const subjects = await Subject.find({
      $or: [{ name: searchRegex }, { code: searchRegex }, { description: searchRegex }]
    });

    // 2. Search Topics (populate Subject model inside)
    const topics = await Topic.find({
      $or: [{ name: searchRegex }, { description: searchRegex }]
    }).populate('subject', 'name code');

    // 3. Search Resources
    const resources = await Resource.find({
      $or: [{ title: searchRegex }, { content: searchRegex }, { details: searchRegex }]
    })
      .populate('subject', 'name code')
      .populate('topic', 'name');

    res.status(200).json({
      success: true,
      data: {
        subjects,
        topics,
        resources
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  globalSearch
};
