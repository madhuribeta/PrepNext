/**
 * Subject Controller
 * 
 * Manages operations on Subjects: list all, fetch specific subject topics.
 */

const Subject = require('../models/Subject');
const Topic = require('../models/Topic');

/**
 * @desc    Get all subjects with topic count
 * @route   GET /api/subjects
 * @access  Private
 */
const getSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.find().lean();
    
    // Add topic count dynamically to every subject mapping
    const subjectList = await Promise.all(
      subjects.map(async (subj) => {
        const topicCount = await Topic.countDocuments({ subject: subj._id });
        return {
          ...subj,
          topicCount
        };
      })
    );

    res.status(200).json({
      success: true,
      count: subjectList.length,
      data: subjectList
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get subject details and associated topics
 * @route   GET /api/subjects/:id
 * @access  Private
 */
const getSubjectById = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    const topics = await Topic.find({ subject: subject._id });

    res.status(200).json({
      success: true,
      data: {
        subject,
        topics
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all questions for a subject (Syllabus Hub view)
 * @route   GET /api/subjects/:id/question-bank
 * @access  Private
 */
const getQuestionBank = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ success: false, message: 'Subject not found' });
    }

    const topics = await Topic.find({ subject: subject._id }).lean();
    const Resource = require('../models/Resource');
    
    // Fetch all resources of type short_answer or long_answer/question for this subject
    const qResources = await Resource.find({ 
      subject: subject._id, 
      type: { $in: ['short_answer', 'long_answer', 'question'] }
    }).populate('topic', 'name').lean();

    res.status(200).json({
      success: true,
      data: {
        subject,
        topics,
        questions: qResources
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSubjects,
  getSubjectById,
  getQuestionBank
};
