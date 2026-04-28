const serverless = require('serverless-http');
const express = require('express');
const cors = require('cors');

const { connectToDatabase } = require('../_lib/db');
const { sendSuccess, sendError } = require('../_lib/response');
const { handleMongooseError } = require('../_lib/validation');
const { authenticateUser } = require('../_lib/auth');
const { Task } = require('../_lib/models');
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

// POST /api/v1/tasks
router.post('/', async (req, res) => {
  try {
    const user = authenticateUser(req.headers);
    const userId = user.id;
    const { title, description, status } = req.body;

    if (!title) {
      return sendError(res, 'Validation Error: Title is required', null, 400);
    }

    if (status && !['todo', 'in-progress', 'done'].includes(status)) {
      return sendError(res, 'Validation Error: Invalid status value', null, 400);
    }

    const task = new Task({ title, description, status, userId });
    const newTask = await task.save();

    await logAction(userId, 'TASK_CREATE');

    return sendSuccess(res, newTask, 201);
  } catch (err) {
    if (err.status) {
      return sendError(res, err.message, null, err.status);
    }
    return handleMongooseError(res, err);
  }
});

// PUT /api/v1/tasks/:id
router.put('/:id', async (req, res) => {
  try {
    const userAuth = authenticateUser(req.headers);
    const userId = userAuth.id;
    const { title, description, status } = req.body;
    
    const task = await Task.findById(req.params.id);
    if (!task) {
      return sendError(res, 'Task not found', null, 404);
    }

    // Ownership check (Admin bypass)
    if (task.userId.toString() !== userId && userAuth.role !== 'admin') {
      return sendError(res, 'Forbidden: You do not have permission to modify this task', null, 403);
    }

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    
    if (status !== undefined) {
      if (!['todo', 'in-progress', 'done'].includes(status)) {
        return sendError(res, 'Validation Error: Invalid status value', null, 400);
      }
      task.status = status;
    }

    const updatedTask = await task.save();

    await logAction(userId, 'TASK_UPDATE');

    return sendSuccess(res, updatedTask);
  } catch (err) {
    if (err.status) {
      return sendError(res, err.message, null, err.status);
    }
    return handleMongooseError(res, err);
  }
});

// DELETE /api/v1/tasks/:id
router.delete('/:id', async (req, res) => {
  try {
    const userAuth = authenticateUser(req.headers);
    const userId = userAuth.id;
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return sendError(res, 'Task not found', null, 404);
    }

    // Ownership check (Admin bypass)
    if (task.userId.toString() !== userId && userAuth.role !== 'admin') {
      return sendError(res, 'Forbidden: You do not have permission to delete this task', null, 403);
    }

    await task.deleteOne();

    await logAction(userId, 'TASK_DELETE');

    return sendSuccess(res, { message: 'Task deleted successfully' });
  } catch (err) {
    if (err.status) {
      return sendError(res, err.message, null, err.status);
    }
    return sendError(res, 'Error deleting task', err.message, 500);
  }
});

app.use('/api/v1/tasks', router);

module.exports.handler = serverless(app);
