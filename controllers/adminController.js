/**
 * Admin Controller
 * 
 * Handles CRUD operations for Subjects, Topics, and Resources by Admins.
 */

const Subject = require('../models/Subject');
const Topic = require('../models/Topic');
const Resource = require('../models/Resource');

// --- Subjects ---

exports.createSubject = async (req, res, next) => {
  try {
    const subject = await Subject.create(req.body);
    res.status(201).json({ success: true, data: subject });
  } catch (error) {
    next(error);
  }
};

exports.updateSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
    res.status(200).json({ success: true, data: subject });
  } catch (error) {
    next(error);
  }
};

// --- Topics ---

exports.createTopic = async (req, res, next) => {
  try {
    const topic = await Topic.create(req.body);
    // Also increment topic count in subject if needed, or rely on aggregation
    res.status(201).json({ success: true, data: topic });
  } catch (error) {
    next(error);
  }
};

exports.updateTopic = async (req, res, next) => {
  try {
    const topic = await Topic.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!topic) return res.status(404).json({ success: false, message: 'Topic not found' });
    res.status(200).json({ success: true, data: topic });
  } catch (error) {
    next(error);
  }
};

// --- Resources ---

exports.getResources = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.subject) filter.subject = req.query.subject;
    if (req.query.topic)   filter.topic   = req.query.topic;

    const resources = await Resource.find(filter)
      .populate('subject', 'name')
      .populate('topic', 'name')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({ success: true, count: resources.length, data: resources });
  } catch (error) {
    next(error);
  }
};

exports.createResource = async (req, res, next) => {
  try {
    const resourceData = { ...req.body };
    
    // If a file was uploaded, attach its path
    if (req.file) {
      // Create relative url path
      resourceData.fileUrl = `/uploads/${req.file.filename}`;
    }

    const resource = await Resource.create(resourceData);
    res.status(201).json({ success: true, data: resource });
  } catch (error) {
    next(error);
  }
};

exports.updateResource = async (req, res, next) => {
  try {
    const resourceData = { ...req.body };
    
    if (req.file) {
      resourceData.fileUrl = `/uploads/${req.file.filename}`;
    }

    const resource = await Resource.findByIdAndUpdate(req.params.id, resourceData, {
      new: true,
      runValidators: true
    });

    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
    res.status(200).json({ success: true, data: resource });
  } catch (error) {
    next(error);
  }
};

exports.deleteResource = async (req, res, next) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

// --- Summary Stats for Admin Dashboard ---

exports.getAdminStats = async (req, res, next) => {
  try {
    const subjects = await Subject.countDocuments();
    const topics = await Topic.countDocuments();
    const resources = await Resource.countDocuments();
    
    res.status(200).json({
      success: true,
      data: { subjects, topics, resources }
    });
  } catch (error) {
    next(error);
  }
};
