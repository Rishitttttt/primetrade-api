const { validationResult } = require('express-validator');
const User = require('../models/User');
const { sendSuccess, sendError, generateToken } = require('../utils/apiResponse');

exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendError(res, 400, errors.array()[0].msg);
    }

    const { name, email, password, role } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return sendError(res, 409, 'Email already registered');

    // Only allow admin role if explicitly set (in real app, restrict this further)
    const user = await User.create({ name, email, password, role: role === 'admin' ? 'admin' : 'user' });

    const token = generateToken(user._id);
    sendSuccess(res, 201, 'User registered successfully', {
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendError(res, 400, errors.array()[0].msg);
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return sendError(res, 401, 'Invalid email or password');
    }

    const token = generateToken(user._id);
    sendSuccess(res, 200, 'Login successful', {
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res) => {
  sendSuccess(res, 200, 'User profile fetched', {
    user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role },
  });
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password');
    sendSuccess(res, 200, 'Users fetched', { count: users.length, users });
  } catch (err) {
    next(err);
  }
};
