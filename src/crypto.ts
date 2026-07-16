/**
 * Password hashing. Default: argon2.
 *
 * Users can pass their own hash/verify functions to createAuth().
 * These defaults use argon2 — the most secure, memory-hard option.
 */

// We'll use a dynamic import so flint-auth doesn't force argon2 as a dep.
// Users install it themselves: `bun add argon2`

let argon2: typeof import('argon2') | null = null;

async function loadArgon2() {
  if (!argon2) {
    try {
      argon2 = await import('argon2');
    } catch {
      throw new Error(
        'argon2 not installed. Run: bun add argon2\n' +
        'Or pass custom hash/verify functions to createAuth()'
      );
    }
  }
  return argon2;
}

export async function hashPassword(password: string): Promise<string> {
  const argon2Mod = await loadArgon2();
  return argon2Mod.hash(password);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const argon2Mod = await loadArgon2();
  return argon2Mod.verify(hash, password);
}
