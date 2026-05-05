import crypto from 'crypto';

export const SECRET_KEY_FRONTEND = process.env.SECRET_KEY_FRONTEND || 'default_dev_secret_key_123';
export const SECRET_KEY_BACKEND = process.env.SECRET_KEY_BACKEND || 'super_secret_backend_only_key_999';

/**
 * Validates the checksum hash for score submission
 * Hash format: SHA-256(score + userId + gameId + timestamp + SECRET_KEY_FRONTEND)
 */
export function validateHash(score: number, userId: string, gameId: string, timestamp: number, hash: string): boolean {
    const payload = `${score}${userId}${gameId}${timestamp}${SECRET_KEY_FRONTEND}`;
    const expectedHash = crypto.createHash('sha256').update(payload).digest('hex');
    return expectedHash === hash;
}

/**
 * Generates a hash for testing purposes
 */
export function generateHash(score: number, userId: string, gameId: string, timestamp: number): string {
    const payload = `${score}${userId}${gameId}${timestamp}${SECRET_KEY_FRONTEND}`;
    return crypto.createHash('sha256').update(payload).digest('hex');
}
