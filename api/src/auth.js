import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';

const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
// Si no hay JWT_SECRET se genera uno al arrancar (las sesiones caducan al reiniciar).
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

// Hash calculado una sola vez al arrancar: la contraseña nunca se compara en texto plano.
const adminHash = ADMIN_PASSWORD ? bcrypt.hashSync(ADMIN_PASSWORD, 12) : null;

export function checkCredentials(user, password) {
  if (!adminHash) return false;
  const userOk = crypto.timingSafeEqual(
    crypto.createHash('sha256').update(String(user)).digest(),
    crypto.createHash('sha256').update(ADMIN_USER).digest(),
  );
  const passOk = bcrypt.compareSync(String(password), adminHash);
  return userOk && passOk;
}

export const signToken = () => jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '12h' });

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'No autorizado' });
  try {
    jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Sesión vencida' });
  }
}

export const adminConfigured = () => Boolean(adminHash);
