const serverless = require('serverless-http');
const express = require('express');
const cors = require('cors');

const { connectToDatabase } = require('../_lib/db');
const { sendSuccess, sendError } = require('../_lib/response');
const { authenticateAdmin } = require('../_lib/auth');
const { Log } = require('../_lib/models');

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

// GET /api/v1/logs
// ONLY admins can access this route
router.get('/', async (req, res) => {
  try {
    authenticateAdmin(req.headers);

    // Populate the userId to return useful information
    const logs = await Log.find()
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 })
      .limit(100);
      
    return sendSuccess(res, logs);
  } catch (err) {
    if (err.status) {
      return sendError(res, err.message, null, err.status);
    }
    return sendError(res, 'Error fetching logs', err.message, 500);
  }
});

app.use('/api/v1/logs', router);

module.exports.handler = serverless(app);
