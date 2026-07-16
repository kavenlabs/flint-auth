/**
 * flint-auth — multi-tenant auth for SQLite, built on flint-orm
 *
 * v1 scope: register, login, getSession, logout
 * No Better Auth dependency. No AsyncLocalStorage.
 * Tenant ID is explicit.
 */
import { eq, and } from 'flint-orm';
import { createId } from './utils';
import { hashPassword, verifyPassword } from './crypto';
import { generateToken, isExpired } from './session';
import { user, session, account } from './schema';

export interface FlintAuthConfig {
  /** flint-orm database instance */
  db: any;
  /** Password hashing function (default: argon2) */
  hash?: (password: string) => Promise<string>;
  /** Password verification function (default: argon2) */
  verify?: (password: string, hash: string) => Promise<boolean>;
  /** Session expiry in seconds (default: 7 days) */
  sessionExpiry?: number;
}

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface Session {
  id: string;
  token: string;
  userId: string;
  expiresAt: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface AuthResult {
  user: User;
  session: Session;
}

/**
 * Create an auth instance.
 *
 * Usage:
 * ```ts
 * const auth = createAuth({ db: myFlintDb });
 *
 * // Register
 * const { user, session } = await auth.register({
 *   email: 'alice@example.com',
 *   password: 'securePass123',
 *   name: 'Alice',
 * });
 *
 * // Login
 * const result = await auth.login({
 *   email: 'alice@example.com',
 *   password: 'securePass123',
 * });
 *
 * // Get session
 * const session = await auth.getSession(result.session.token);
 *
 * // Logout
 * await auth.logout(session.token);
 * ```
 */
export function createAuth(config: FlintAuthConfig) {
  const {
    db,
    hash = hashPassword,
    verify = verifyPassword,
    sessionExpiry = 60 * 60 * 24 * 7, // 7 days
  } = config;

  async function register(input: RegisterInput): Promise<AuthResult> {
    // Check if email exists
    const existing = await db
      .selectFrom(user)
      .where(eq(user.email, input.email))
      .single()
      .execute();

    if (existing) {
      throw new Error('Email already registered');
    }

    const now = new Date().toISOString();
    const userId = createId();
    const passwordHash = await hash(input.password);

    // Create user
    const [createdUser] = await db
      .insert(user)
      .values({
        id: userId,
        name: input.name,
        email: input.email,
        emailVerified: 0,
        role: 'user',
        createdAt: now,
        updatedAt: now,
      })
      .returning()
      .execute();

    // Create account (password provider)
    await db.insert(account).values({
      id: createId(),
      accountId: input.email,
      providerId: 'email',
      userId: userId,
      password: passwordHash,
      createdAt: now,
      updatedAt: now,
    });

    // Create session
    const sess = await createSession(userId);

    return { user: createdUser, session: sess };
  }

  async function login(input: LoginInput): Promise<AuthResult> {
    // Find user by email
    const foundUser = await db
      .selectFrom(user)
      .where(eq(user.email, input.email))
      .single()
      .execute();

    if (!foundUser) {
      throw new Error('Invalid email or password');
    }

    // Find account with password
    const foundAccount = await db
      .selectFrom(account)
      .where(and(eq(account.userId, foundUser.id), eq(account.providerId, 'email')))
      .single()
      .execute();

    if (!foundAccount?.password) {
      throw new Error('Invalid email or password');
    }

    // Verify password
    const valid = await verify(input.password, foundAccount.password);
    if (!valid) {
      throw new Error('Invalid email or password');
    }

    // Create session
    const sess = await createSession(foundUser.id);

    return { user: foundUser, session: sess };
  }

  async function getSession(token: string): Promise<{ user: User; session: Session } | null> {
    const foundSession = await db
      .selectFrom(session)
      .where(eq(session.token, token))
      .single()
      .execute();

    if (!foundSession) return null;

    // Check expiry
    if (isExpired(foundSession.expiresAt)) {
      await db.delete(session).where(eq(session.id, foundSession.id)).execute();
      return null;
    }

    const foundUser = await db
      .selectFrom(user)
      .where(eq(user.id, foundSession.userId))
      .single()
      .execute();

    if (!foundUser) return null;

    return { user: foundUser, session: foundSession };
  }

  async function logout(token: string): Promise<void> {
    await db.delete(session).where(eq(session.token, token)).execute();
  }

  async function createSession(userId: string): Promise<Session> {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + sessionExpiry * 1000);

    const [sess] = await db
      .insert(session)
      .values({
        id: createId(),
        token: generateToken(),
        userId,
        expiresAt: expiresAt.toISOString(),
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      })
      .returning()
      .execute();

    return sess;
  }

  return {
    register,
    login,
    getSession,
    logout,
  };
}
