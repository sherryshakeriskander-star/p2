const serverless = require('serverless-http');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const { connectToDatabase } = require('../_lib/db');
const { sendSuccess, sendError } = require('../_lib/response');
const { handleMongooseError } = require('../_lib/validation');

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

const { verifyToken } = require('../_lib/auth');
const { Preferences } = require('../_lib/models');

const router = express.Router();

// GET /api/v1/settings
router.get('/', verifyToken, async (req, res) => {
  try {
    // Extract userId from JWT
    const userId = req.user.id;

    let prefs = await Preferences.findOne({ userId });
    
    // If user has no preferences saved yet, return default object
    if (!prefs) {
      prefs = {
        userId,
        theme: 'dark',
        tablePageSize: 10,
        defaultSort: 'createdAt'
      };
    }

    return sendSuccess(res, prefs);
  } catch (err) {
    return sendError(res, 'Error fetching preferences', err.message, 500);
  }
});

// PUT /api/v1/settings
router.put('/', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id; // Extract from JWT
    const { theme, tablePageSize, defaultSort } = req.body;

    // Upsert logic: find existing or create new
    let prefs = await Preferences.findOne({ userId });
    if (!prefs) {
      prefs = new Preferences({ userId });
    }

    if (theme !== undefined) prefs.theme = theme;
    if (tablePageSize !== undefined) prefs.tablePageSize = tablePageSize;
    if (defaultSort !== undefined) prefs.defaultSort = defaultSort;

    const updatedPrefs = await prefs.save();

    const { logAction } = require('../_lib/log');
    await logAction(userId, 'SETTINGS_UPDATE');

    return sendSuccess(res, updatedPrefs);
  } catch (err) {
    return handleMongooseError(res, err);
  }
});

app.use('/api/v1/settings', router);

module.exports.handler = serverless(app);
