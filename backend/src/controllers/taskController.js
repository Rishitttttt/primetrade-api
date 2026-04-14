const { validationResult } = require('express-validator');
const Task = require('../models/Task');
const { sendSuccess, sendError } = require('../utils/apiResponse');

exports.createTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return sendError(res, 400, errors.array()[0].msg);

    const { title, description, status, priority } = req.body;
    const task = await Task.create({ title, description, status, priority, user: req.user._id });
    sendSuccess(res, 201, 'Task created', { task });
  } catch (err) {
    next(err);
  }
};

exports.getTasks = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
    const { status, priority, page = 1, limit = 10 } = req.query;

    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const skip = (page - 1) * limit;
    const [tasks, total] = await Promise.all([
      Task.find(filter).populate('user', 'name email').skip(skip).limit(Number(limit)).sort('-createdAt'),
      Task.countDocuments(filter),
    ]);

    sendSuccess(res, 200, 'Tasks fetched', {
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      tasks,
    });
  } catch (err) {
    next(err);
  }
};

exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('user', 'name email');
    if (!task) return sendError(res, 404, 'Task not found');
    if (req.user.role !== 'admin' && task.user._id.toString() !== req.user._id.toString()) {
      return sendError(res, 403, 'Not authorized to view this task');
    }
    sendSuccess(res, 200, 'Task fetched', { task });
  } catch (err) {
    next(err);
  }
};

exports.updateTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return sendError(res, 400, errors.array()[0].msg);

    let task = await Task.findById(req.params.id);
    if (!task) return sendError(res, 404, 'Task not found');
    if (req.user.role !== 'admin' && task.user.toString() !== req.user._id.toString()) {
      return sendError(res, 403, 'Not authorized to update this task');
    }

    const { title, description, status, priority } = req.body;
    task = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, status, priority },
      { new: true, runValidators: true }
    );
    sendSuccess(res, 200, 'Task updated', { task });
  } catch (err) {
    next(err);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return sendError(res, 404, 'Task not found');
    if (req.user.role !== 'admin' && task.user.toString() !== req.user._id.toString()) {
      return sendError(res, 403, 'Not authorized to delete this task');
    }
    await task.deleteOne();
    sendSuccess(res, 200, 'Task deleted', {});
  } catch (err) {
    next(err);
  }
};
