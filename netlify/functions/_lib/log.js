const { Log } = require('./models');

const logAction = async (userId, action) => {
  try {
    const log = new Log({ userId, action });
    await log.save();
  } catch (error) {
    // We log it to the console but we don't throw an error to prevent crashing the main request
    console.error(`Audit Log Failed for User ${userId}: ${action}`, error);
  }
};

module.exports = { logAction };
