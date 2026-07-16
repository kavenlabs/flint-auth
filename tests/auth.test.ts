import { describe, it, expect } from 'bun:test';
import { createAuth } from '../src';

// Minimal mock flint-orm client for smoke testing
const mockDb = {
  selectFrom: (_table: any) => ({
    where: (_condition: any) => ({
      single: () => ({
        execute: async () => null,
      }),
      execute: async () => [],
    }),
    single: () => ({
      execute: async () => null,
    }),
    execute: async () => [],
  }),
  insert: (_table: any) => ({
    values: (row: any) => ({
      returning: () => ({
        execute: async () => [row],
      }),
      execute: async () => ({}),
    }),
  }),
  delete: (_table: any) => ({
    where: (_condition: any) => ({
      execute: async () => ({}),
    }),
  }),
};

describe('flint-auth', () => {
  it('exports createAuth', () => {
    expect(typeof createAuth).toBe('function');
  });

  it('creates auth instance with all methods', () => {
    const auth = createAuth({ db: mockDb as any });
    expect(auth).toHaveProperty('register');
    expect(auth).toHaveProperty('login');
    expect(auth).toHaveProperty('getSession');
    expect(auth).toHaveProperty('logout');
    expect(typeof auth.register).toBe('function');
    expect(typeof auth.login).toBe('function');
    expect(typeof auth.getSession).toBe('function');
    expect(typeof auth.logout).toBe('function');
  });
});
