const jwt = require('jsonwebtoken');

const authenticateUser = (headers) => {
  const authHeader = headers.authorization || headers.Authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw { status: 401, message: 'Unauthorized: Missing or invalid token' };
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    return decoded;
  } catch (err) {
    throw { status: 403, message: 'Forbidden: Invalid token' };
  }
};

const authenticateAdmin = (headers) => {
  const user = authenticateUser(headers);
  if (user.role !== 'admin') {
    throw { status: 403, message: 'Forbidden: Admin access required' };
  }
  return user;
};

module.exports = { authenticateUser, authenticateAdmin };
