import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || '{{JWT_SECRET}}';

export const generateAccessToken = (id: string): string => {
  return jwt.sign({ id }, JWT_SECRET, {
    expiresIn: '15m',
  });
};

export const generateRefreshToken = (id: string): string => {
  return jwt.sign({ id }, JWT_SECRET, {
    expiresIn: '7d',
  });
};

export const verifyToken = (token: string): any => {
  return jwt.verify(token, JWT_SECRET);
};
