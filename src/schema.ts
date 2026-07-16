/**
 * Auth table definitions using flint-orm's table().
 * Users own these — they can add custom columns.
 */
import { text, integer } from 'flint-orm';

export const user = {
  tableName: 'user' as const,
  columns: {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    emailVerified: integer('emailVerified').default(0),
    image: text('image'),
    role: text('role').default('user'),
    createdAt: text('createdAt').notNull(),
    updatedAt: text('updatedAt').notNull(),
  },
};

export const session = {
  tableName: 'session' as const,
  columns: {
    id: text('id').primaryKey(),
    token: text('token').notNull().unique(),
    userId: text('userId').notNull(),
    expiresAt: text('expiresAt').notNull(),
    ipAddress: text('ipAddress'),
    userAgent: text('userAgent'),
    createdAt: text('createdAt').notNull(),
    updatedAt: text('updatedAt').notNull(),
  },
};

export const account = {
  tableName: 'account' as const,
  columns: {
    id: text('id').primaryKey(),
    accountId: text('accountId').notNull(),
    providerId: text('providerId').notNull(),
    userId: text('userId').notNull(),
    password: text('password'),
    createdAt: text('createdAt').notNull(),
    updatedAt: text('updatedAt').notNull(),
  },
};
