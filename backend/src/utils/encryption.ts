import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32; // 256 bits

const getEncryptionKey = (): Buffer => {
  const key = process.env.ENCRYPTION_KEY;
  if (!key) {
    throw new Error('ENCRYPTION_KEY environment variable is not set');
  }
  
  // If key is base64 encoded, decode it; otherwise use it directly
  try {
    return Buffer.from(key, 'base64');
  } catch {
    // If not base64, use the key directly (should be 32 bytes)
    const keyBuffer = Buffer.from(key, 'utf8');
    if (keyBuffer.length !== KEY_LENGTH) {
      throw new Error(`ENCRYPTION_KEY must be ${KEY_LENGTH} bytes (or base64 encoded ${KEY_LENGTH} bytes)`);
    }
    return keyBuffer;
  }
};

export interface EncryptedData {
  encrypted: Buffer;
  iv: Buffer;
  authTag: Buffer;
}

export const encryptFile = (buffer: Buffer): EncryptedData => {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(16); // 128 bits for GCM
  
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  
  const encrypted = Buffer.concat([
    cipher.update(buffer),
    cipher.final(),
  ]);
  
  const authTag = cipher.getAuthTag();
  
  return {
    encrypted,
    iv,
    authTag,
  };
};

export const decryptFile = (
  encrypted: Buffer,
  iv: Buffer,
  authTag: Buffer
): Buffer => {
  const key = getEncryptionKey();
  
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  
  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);
  
  return decrypted;
};

