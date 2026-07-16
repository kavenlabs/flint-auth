/**
 * ID generation. Uses crypto.randomUUID() — no deps.
 */
export function createId(): string {
  return crypto.randomUUID();
}
