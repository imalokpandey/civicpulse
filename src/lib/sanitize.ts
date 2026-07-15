/**
 * Strips tags and control characters from free-text input before it is persisted
 * or handed to the AI provider. This is a defense-in-depth layer — React already
 * escapes output on render, and Prisma parameterizes queries — but stored HTML/script
 * fragments should never reach the database in the first place.
 */
export function sanitizeText(input: string): string {
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .trim();
}
