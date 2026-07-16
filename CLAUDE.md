# flint-auth

Multi-tenant auth for SQLite, built on flint-orm. No Better Auth dependency.

## Structure

```
src/
├── index.ts      # Public API exports
├── auth.ts       # Core: createAuth(), register, login, getSession, logout
├── schema.ts     # Table definitions (user, session, account)
├── crypto.ts     # Password hashing (argon2, dynamic import)
├── session.ts    # Token generation, expiry check
└── utils.ts      # ID generation
```

## v1 Scope

- ✅ Register (email + password + name)
- ✅ Login (email + password → session token)
- ✅ Get session (validate token → user)
- ✅ Logout (invalidate token)
- ❌ OAuth (later)
- ❌ JWT (later)
- ❌ AsyncLocalStorage (not needed — tenant ID is explicit)

## How it works

```ts
import { createAuth } from 'flint-auth';

const auth = createAuth({ db: myFlintDb });

// Register
const { user, session } = await auth.register({
  email: 'alice@example.com',
  password: 'securePass123',
  name: 'Alice',
});

// Login
const result = await auth.login({
  email: 'alice@example.com',
  password: 'securePass123',
});

// Get session
const session = await auth.getSession(result.session.token);

// Logout
await auth.logout(session.token);
```

## Multi-tenancy

Tenant ID is explicit — no ALS magic:

```ts
// Same auth instance, different tenant
const storeA = createAuth({ db: tenantADB });
const storeB = createAuth({ db: tenantBDB });

// Each operates on its own DB
await storeA.register({ email: 'alice@store-a.com', ... });
await storeB.register({ email: 'alice@store-b.com', ... });
```

## Dependencies

- `flint-orm` — peer dep (user installs both)
- `argon2` — optional (user installs if they want default hashing)

## What needs verification

1. **flint-orm API** — check if `.selectFrom()`, `.where()`, `.insert()`, `.returning()`, `.single()` match actual flint-orm v0.7.0 API
2. **Schema definitions** — verify `text()`, `integer()`, `.primaryKey()`, `.notNull()`, `.unique()`, `.default()` match flint-orm's column API
3. **Return types** — verify `.returning().single()` returns the expected type

## Next steps

1. Verify flint-orm API compatibility
2. Write tests (use bun:sqlite in-memory like the spike)
3. Add rate limiting (later)
4. Add OAuth (later)
