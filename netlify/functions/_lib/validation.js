const { sendError } = require('./response');

const validateUser = (req, res, next) => {
  const { name, email, age } = req.body;
  if (!name || !email || age === undefined) {
    return sendError(res, 'Please provide name, email, and age', null, 400);
  }
  
  const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  if (!emailRegex.test(email)) {
    return sendError(res, 'Validation Error', ['Please fill a valid email address'], 400);
  }

  if (age < 0) {
    return sendError(res, 'Validation Error', ['Age cannot be negative'], 400);
  }

  next();
};

const handleMongooseError = (res, err) => {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    return sendError(res, 'Validation Error', messages, 400);
  }
  return sendError(res, 'Internal Server Error', err.message, 500);
};

module.exports = { validateUser, handleMongooseError };
