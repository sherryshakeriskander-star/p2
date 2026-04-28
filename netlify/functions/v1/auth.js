const serverless = require('serverless-http');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { connectToDatabase } = require('../_lib/db');
const { sendSuccess, sendError } = require('../_lib/response');
const { handleMongooseError } = require('../_lib/validation');
const { User } = require('../_lib/models');
const { logAction } = require('../_lib/log');

const app = express();
app.use(cors());
app.use(express.json());

app.use(async (req, res, next) => {
  try {
    await connectToDatabase();
    next();
  } catch (err) {
    return sendError(res, 'Database connection failed', err.message, 500);
  }
});

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

// POST /api/v1/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, age, password } = req.body;
    if (!name || !email || age === undefined || !password) {
      return sendError(res, 'Please provide name, email, age, and password', null, 400);
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendError(res, 'User with this email already exists', null, 400);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Hardcode first user to admin if needed later, but default to user.
    const user = new User({ name, email, age, password: hashedPassword });
    const newUser = await user.save();

    await logAction(newUser._id, 'USER_SIGNUP');

    // Create token
    const token = jwt.sign({ id: newUser._id, email: newUser.email, role: newUser.role }, JWT_SECRET, { expiresIn: '1d' });

    // Remove password from response
    const userResponse = newUser.toObject();
    delete userResponse.password;

    return sendSuccess(res, { user: userResponse, token }, 201);
  } catch (err) {
    return handleMongooseError(res, err);
  }
});

// POST /api/v1/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return sendError(res, 'Please provide email and password', null, 400);
    }

    // Must explicitly select password because it is { select: false } in schema
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return sendError(res, 'Invalid credentials', null, 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return sendError(res, 'Invalid credentials', null, 401);
    }

    await logAction(user._id, 'USER_LOGIN');

    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '1d' });

    const userResponse = user.toObject();
    delete userResponse.password;

    return sendSuccess(res, { user: userResponse, token });
  } catch (err) {
    return sendError(res, 'Error logging in', err.message, 500);
  }
});

app.use('/api/v1/auth', router);
module.exports.handler = serverless(app);
