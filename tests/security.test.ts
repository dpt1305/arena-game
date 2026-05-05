import { describe, it, expect } from 'vitest';
import { validateHash, generateHash, SECRET_KEY_FRONTEND } from '../server/utils/security';

describe('Security Hash Utils', () => {
    it('should correctly validate a valid hash', () => {
        const score = 100;
        const userId = 'user_123';
        const gameId = 'sudoku';
        const timestamp = Date.now();

        const hash = generateHash(score, userId, gameId, timestamp);

        const isValid = validateHash(score, userId, gameId, timestamp, hash);
        expect(isValid).toBe(true);
    });

    it('should reject an invalid hash', () => {
        const isValid = validateHash(100, 'user_123', 'sudoku', Date.now(), 'fake_hash');
        expect(isValid).toBe(false);
    });

    it('should reject a valid hash if data is tampered with', () => {
        const score = 100;
        const userId = 'user_123';
        const gameId = 'sudoku';
        const timestamp = Date.now();

        const hash = generateHash(score, userId, gameId, timestamp);

        // Tamper with score
        const isValid = validateHash(999, userId, gameId, timestamp, hash);
        expect(isValid).toBe(false);
    });
});
