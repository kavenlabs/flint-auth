/**
 * Session token generation and validation.
 *
 * Uses cryptographically secure random tokens.
 * No JWT — just opaque strings stored in DB.
 */

/**
 * Generate a secure random token (64 hex chars = 256 bits).
 */
export function generateToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Check if an ISO date string is in the past.
 */
export function isExpired(expiresAt: string): boolean {
  return new Date(expiresAt) < new Date();
}
