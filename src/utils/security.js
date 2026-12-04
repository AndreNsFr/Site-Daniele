import bcrypt from 'bcrypt';
import crypto from 'crypto';

export async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export function generateNonce() {
  return crypto.randomBytes(16).toString('base64');
}

export function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  return input
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .trim();
}

export function maskEmail(email) {
  const [local, domain] = email.split('@');
  if (local.length <= 2) return `${local[0]}***@${domain}`;
  return `${local.slice(0, 2)}***@${domain}`;
}

export function maskPhone(phone) {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length >= 8) {
    return `(${cleaned.slice(0, 2)}) ****-${cleaned.slice(-4)}`;
  }
  return phone;
}