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
    const users = await User.find().sort({ createdAt: -1 });
    return sendSuccess(res, users);
  } catch (err) {
    return sendError(res, 'Error fetching users', err.message, 500);
  }
});

// POST /users
router.post('/users', validateUser, async (req, res) => {
  try {
    const { name, email, age } = req.body;
    const user = new User({ name, email, age });
    const newUser = await user.save();
    return sendSuccess(res, newUser, 201);
  } catch (err) {
    return handleMongooseError(res, err);
  }
});

// PUT /users/:id
router.put('/users/:id', async (req, res) => {
  try {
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
    return handleMongooseError(res, err);
  }
});

// DELETE /users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return sendError(res, 'User not found', null, 404);
    }

    await user.deleteOne();
    return sendSuccess(res, { message: 'User deleted successfully' });
  } catch (err) {
    return sendError(res, 'Error deleting user', err.message, 500);
  }
});

// Attach router to /api/v1 base path
app.use('/api/v1', router);

// Export the serverless handler
module.exports.handler = serverless(app);
