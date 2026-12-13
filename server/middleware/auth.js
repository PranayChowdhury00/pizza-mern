import jwt from 'jsonwebtoken';
const read = (req) => { try { return jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), process.env.JWT_SECRET); } catch { return null; } };
export const optionalAuth = (req, _res, next) => { req.user = read(req); next(); };
export const requireAuth = (req, res, next) => { req.user = read(req); req.user ? next() : res.status(401).json({ message: 'Please log in' }); };
export const requireAdmin = (req, res, next) => requireAuth(req, res, () => req.user.role === 'admin' ? next() : res.status(403).json({ message: 'Admins only' }));
