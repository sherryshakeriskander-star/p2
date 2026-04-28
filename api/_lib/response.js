const sendSuccess = (res, data, statusCode = 200) => {
  return res.status(statusCode).json({ success: true, data });
};

const sendError = (res, message, error = null, statusCode = 500) => {
  const payload = { message };
  if (error) {
    payload.error = error;
  }
  return res.status(statusCode).json(payload);
};

module.exports = { sendSuccess, sendError };
