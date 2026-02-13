/**
 * Simple encryption/decryption utility for localStorage
 * WARNING: This is NOT production-grade encryption. It's obfuscation to prevent casual viewing.
 * For true security, never store passwords client-side.
 */

const ENCRYPTION_KEY = 'wowchat-remember-me-key'; // In production, this should be more complex

/**
 * Simple XOR-based encryption (obfuscation)
 * This prevents casual viewing but is NOT cryptographically secure
 */
export const encryptData = (data: string): string => {
  try {
    const encrypted = btoa(
      data
        .split('')
        .map((char, i) =>
          String.fromCharCode(
            // eslint-disable-next-line no-bitwise
            char.charCodeAt(0) ^ ENCRYPTION_KEY.charCodeAt(i % ENCRYPTION_KEY.length)
          )
        )
        .join('')
    );
    return encrypted;
  } catch (error) {
    console.error('Encryption error:', error);
    return '';
  }
};

/**
 * Decrypt data encrypted with encryptData
 */
export const decryptData = (encryptedData: string): string => {
  try {
    if (!encryptedData) return '';

    const decrypted = atob(encryptedData)
      .split('')
      .map((char, i) =>
        String.fromCharCode(
          // eslint-disable-next-line no-bitwise
          char.charCodeAt(0) ^ ENCRYPTION_KEY.charCodeAt(i % ENCRYPTION_KEY.length)
        )
      )
      .join('');
    return decrypted;
  } catch (error) {
    console.error('Decryption error:', error);
    return '';
  }
};
