import asyncHandler from 'express-async-handler';
import jwt from 'jsonwebtoken';

const ValidateToken = asyncHandler(async (req, res, next) => {
  let token;

  // Accept authorization header case-insensitively and tolerate different casing for 'Bearer'
  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (authHeader) {
    const parts = authHeader.split(' ');
    if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
      token = parts[1];
    }
  }

  if (!token) {
    return res.status(401).json({ title: 'NO_TOKEN', message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    // support tokens that have either `user` object or direct payload
    req.user = decoded.user || decoded;
    return next();
  } catch (error) {
    console.error('Token verification failed:', error.message);
    return res.status(401).json({ title: 'INVALID_TOKEN', message: 'Token invalid or expired' });
  }
});

export default ValidateToken;
