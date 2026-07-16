/**
 * flint-auth — multi-tenant auth for SQLite, built on flint-orm
 *
 * v1: Email + password auth
 */
export { createAuth } from './auth';
export type {
  FlintAuthConfig,
  RegisterInput,
  LoginInput,
  Session,
  User,
  AuthResult,
} from './auth';

export { hashPassword, verifyPassword } from './crypto';
export { generateToken, isExpired } from './session';
export { createId } from './utils';

export * from './schema';
