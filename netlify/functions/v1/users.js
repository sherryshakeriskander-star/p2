const serverless = require('serverless-http');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Import utilities
const { connectToDatabase } = require('../_lib/db');
const { sendSuccess, sendError } = require('../_lib/response');
const { validateUser, handleMongooseError } = require('../_lib/validation');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Global DB Connection Middleware
app.use(async (req, res, next) => {
  try {
    await connectToDatabase();
    next();
  } catch (err) {
    console.error('Database connection error:', err);
    return sendError(res, 'Database connection failed', err.message, 500);
  }
});

const { User } = require('../_lib/models');

// Router
const router = express.Router();

// GET /users
router.get('/users', async (req, res) => {
  try {
    authenticateUser(req.headers);
    const users = await User.find().sort({ createdAt: -1 });
    return sendSuccess(res, users);
  } catch (err) {
    if (err.status) return sendError(res, err.message, null, err.status);
    return sendError(res, 'Error fetching users', err.message, 500);
  }
});

// POST /users
router.post('/users', validateUser, async (req, res) => {
  try {
    const auth = authenticateUser(req.headers);
    if (auth.role !== 'admin') {
      return sendError(res, 'Forbidden: Only admins can manually create users', null, 403);
    }
    const { name, email, age } = req.body;
    const user = new User({ name, email, age });
    const newUser = await user.save();
    return sendSuccess(res, newUser, 201);
  } catch (err) {
    if (err.status) return sendError(res, err.message, null, err.status);
    return handleMongooseError(res, err);
  }
});

// PUT /users/:id
router.put('/users/:id', async (req, res) => {
  try {
    const auth = authenticateUser(req.headers);
    if (auth.id !== req.params.id && auth.role !== 'admin') {
      return sendError(res, 'Forbidden: Cannot edit other users', null, 403);
    }
    const { name, email, age } = req.body;
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return sendError(res, 'User not found', null, 404);
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (age !== undefined) user.age = age;

    const updatedUser = await user.save();
    return sendSuccess(res, updatedUser);
  } catch (err) {
    if (err.status) return sendError(res, err.message, null, err.status);
    return handleMongooseError(res, err);
  }
});

// DELETE /users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    const auth = authenticateUser(req.headers);
    if (auth.role !== 'admin') {
      return sendError(res, 'Forbidden: Only admins can delete users', null, 403);
    }
    const user = await User.findById(req.params.id);
    if (!user) {
      return sendError(res, 'User not found', null, 404);
    }

    await user.deleteOne();
    return sendSuccess(res, { message: 'User deleted successfully' });
  } catch (err) {
    if (err.status) return sendError(res, err.message, null, err.status);
    return sendError(res, 'Error deleting user', err.message, 500);
  }
});

const { Task } = require('../_lib/models');
const { authenticateUser } = require('../_lib/auth');

// GET /users/:id/tasks
router.get('/users/:id/tasks', async (req, res) => {
  try {
    const userAuth = authenticateUser(req.headers);
    const targetUserId = req.params.id;

    // Users can only access their own tasks (unless admin)
    if (userAuth.id !== targetUserId && userAuth.role !== 'admin') {
      return sendError(res, 'Forbidden: You can only view your own tasks', null, 403);
    }

    const tasks = await Task.find({ userId: targetUserId }).sort({ createdAt: -1 });
    return sendSuccess(res, tasks);
  } catch (err) {
    if (err.status) {
      return sendError(res, err.message, null, err.status);
    }
    return sendError(res, 'Error fetching user tasks', err.message, 500);
  }
});

// Attach router to /api/v1 base path
app.use('/api/v1', router);

// Export the serverless handler
module.exports.handler = serverless(app);
