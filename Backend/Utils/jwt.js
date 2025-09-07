import jwt from 'jsonwebtoken';

// Generate token (synchronous)
export function generateToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES || '7d',
  });
}

// Verify token (synchronous)
export function verifyToken(token) {
  if (typeof token !== 'string') {
    throw new Error('JWT must be a string');
  }
  return jwt.verify(token, process.env.JWT_SECRET);
}