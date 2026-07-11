const Resource = require('../models/Resource');

/**
 * @desc    Get resources based on filters (like topic or subject)
 * @route   GET /api/resources
 * @access  Private (Student/Admin)
 */
exports.getResources = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.topic) {
      filter.topic = req.query.topic;
    }
    if (req.query.subject) {
      filter.subject = req.query.subject;
    }
    if (req.query.type) {
      filter.type = req.query.type;
    }

    const resources = await Resource.find(filter)
      .populate('topic', 'name')
      .populate('subject', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: resources.length,
      data: resources
    });
  } catch (error) {
    next(error);
  }
};
