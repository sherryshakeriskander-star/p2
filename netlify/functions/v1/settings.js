const serverless = require('serverless-http');
const express = require('express');
const cors = require('cors');

const { connectToDatabase } = require('../_lib/db');
const { sendSuccess, sendError } = require('../_lib/response');
const { handleMongooseError } = require('../_lib/validation');
const { authenticateUser } = require('../_lib/auth');
const { Preferences } = require('../_lib/models');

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

// GET /api/v1/settings
router.get('/', async (req, res) => {
  try {
    const user = authenticateUser(req.headers);
    const userId = user.id;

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
    if (err.status) {
      return sendError(res, err.message, null, err.status);
    }
    return sendError(res, 'Error fetching preferences', err.message, 500);
  }
});

// PUT /api/v1/settings
router.put('/', async (req, res) => {
  try {
    const user = authenticateUser(req.headers);
    const userId = user.id;
    const { theme, tablePageSize, defaultSort, notifications } = req.body;

    // Validation
    if (theme && !['light', 'dark', 'system'].includes(theme)) {
      return sendError(res, 'Validation Error: Invalid theme value', null, 400);
    }
    if (tablePageSize !== undefined && (typeof tablePageSize !== 'number' || tablePageSize < 1)) {
      return sendError(res, 'Validation Error: Invalid tablePageSize', null, 400);
    }
    if (notifications !== undefined && typeof notifications !== 'boolean') {
      return sendError(res, 'Validation Error: notifications must be a boolean', null, 400);
    }

    // Upsert logic: find existing or create new
    let prefs = await Preferences.findOne({ userId });
    if (!prefs) {
      prefs = new Preferences({ userId });
    }

    if (theme !== undefined) prefs.theme = theme;
    if (tablePageSize !== undefined) prefs.tablePageSize = tablePageSize;
    if (defaultSort !== undefined) prefs.defaultSort = defaultSort;
    if (notifications !== undefined) prefs.notifications = notifications;

    const updatedPrefs = await prefs.save();

    const { logAction } = require('../_lib/log');
    await logAction(userId, 'SETTINGS_UPDATE');

    return sendSuccess(res, updatedPrefs);
  } catch (err) {
    if (err.status) {
      return sendError(res, err.message, null, err.status);
    }
    return handleMongooseError(res, err);
  }
});

app.use('/api/v1/settings', router);

module.exports.handler = serverless(app);
