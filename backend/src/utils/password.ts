import bcrypt from 'bcrypt';

/**
 * Number of salt rounds for bcrypt hashing.
 * Higher values are more secure but slower.
 * 10-12 rounds is recommended for most applications.
 */
const SALT_ROUNDS = 10;

/**
 * Hashes a plain text password using bcrypt.
 * 
 * @param plainPassword - The plain text password to hash
 * @returns Promise<string> - The hashed password
 * @throws Error if hashing fails
 */
export async function hashPassword(plainPassword: string): Promise<string> {
  if (!plainPassword || plainPassword.trim().length === 0) {
    throw new Error('Password cannot be empty');
  }
  
  return await bcrypt.hash(plainPassword, SALT_ROUNDS);
}

/**
 * Verifies a plain text password against a hash.
 * 
 * @param plainPassword - The plain text password to verify
 * @param hash - The hashed password to compare against
 * @returns Promise<boolean> - True if password matches, false otherwise
 * @throws Error if verification fails
 */
export async function verifyPassword(
  plainPassword: string,
  hash: string
): Promise<boolean> {
  if (!plainPassword || !hash) {
    return false;
  }
  
  return await bcrypt.compare(plainPassword, hash);
}

