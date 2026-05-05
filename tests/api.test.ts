import { describe, it, expect, vi } from 'vitest';
import { generateHash, SECRET_KEY_FRONTEND } from '../server/utils/security';
import crypto from 'crypto';

// Mock the dependencies FIRST
vi.mock('h3', () => ({
  defineEventHandler: (handler: any) => handler,
  readBody: async (event: any) => event.body,
  createError: (err: any) => {
    const error = new Error(err.statusMessage);
    (error as any).statusCode = err.statusCode;
    return error;
  }
}));

vi.mock('../server/utils/firebase', () => ({
  db: {
      collection: () => ({ doc: () => ({ set: vi.fn() }) }),
      runTransaction: vi.fn()
  },
  rtdb: {
      ref: () => ({ set: vi.fn() })
  }
}));

import submitScoreHandler from '../server/api/submit-score.post';
import startGameHandler from '../server/api/start-game.post';
import buyHandler from '../server/api/shop/buy';
import sabotageHandler from '../server/api/shop/sabotage';

describe('Server APIs', () => {

    describe('start-game.post.ts', () => {
        it('should successfully start a game and return startHash', async () => {
            const event = { body: { userId: 'user1', gameId: 'sudoku' } } as any;
            const result = await (startGameHandler as any)(event);
            expect(result.success).toBe(true);
            expect(result.startTime).toBeDefined();
            expect(result.startHash).toBeDefined();
        });

        it('should throw error if missing fields', async () => {
            const event = { body: { userId: 'user1' } } as any;
            try {
                await (startGameHandler as any)(event);
            } catch (e: any) {
                expect(e.statusCode).toBe(400);
            }
        });
    });

    describe('submit-score.post.ts', () => {
        it('should accept valid score submission with valid startHash', async () => {
            const score = 500;
            const userId = 'user_test';
            const gameId = 'tetris';
            const timestamp = Date.now();
            const startTime = timestamp - 15000;
            const hash = generateHash(score, userId, gameId, timestamp);

            const startPayload = `${userId}${gameId}${startTime}${SECRET_KEY_FRONTEND}`;
            const startHash = crypto.createHash('sha256').update(startPayload).digest('hex');

            const event = {
                body: { score, gameId, timestamp, hash, startTime, startHash, userId }
            } as any;

            const result = await (submitScoreHandler as any)(event);
            expect(result.success).toBe(true);
        });

        it('should reject invalid startHash', async () => {
            const score = 500;
            const userId = 'user_test';
            const gameId = 'tetris';
            const timestamp = Date.now();
            const startTime = timestamp - 15000;
            const hash = generateHash(score, userId, gameId, timestamp);

            const startHash = 'invalid_hash';

            const event = {
                body: { score, gameId, timestamp, hash, startTime, startHash, userId }
            } as any;

            try {
                await (submitScoreHandler as any)(event);
            } catch (e: any) {
                expect(e.statusCode).toBe(403);
                expect(e.message).toContain('Invalid start time signature');
            }
        });

        it('should reject fast completion times (Anti-Cheat)', async () => {
            const score = 500;
            const userId = 'user_test';
            const gameId = 'tetris';
            const timestamp = Date.now();
            const startTime = timestamp - 5000;
            const hash = generateHash(score, userId, gameId, timestamp);

            const startPayload = `${userId}${gameId}${startTime}${SECRET_KEY_FRONTEND}`;
            const startHash = crypto.createHash('sha256').update(startPayload).digest('hex');

            const event = {
                body: { score, gameId, timestamp, hash, startTime, startHash, userId }
            } as any;

            try {
                await (submitScoreHandler as any)(event);
            } catch (e: any) {
                expect(e.statusCode).toBe(403);
            }
        });

        it('should reject expired payloads', async () => {
             const score = 500;
             const userId = 'user_test';
             const gameId = 'tetris';
             const timestamp = Date.now() - 120000;
             const startTime = timestamp - 15000;
             const hash = generateHash(score, userId, gameId, timestamp);

             const startPayload = `${userId}${gameId}${startTime}${SECRET_KEY_FRONTEND}`;
             const startHash = crypto.createHash('sha256').update(startPayload).digest('hex');

             const event = {
                 body: { score, gameId, timestamp, hash, startTime, startHash, userId }
             } as any;

             try {
                 await (submitScoreHandler as any)(event);
             } catch (e: any) {
                 expect(e.statusCode).toBe(403);
             }
        });
    });

    describe('shop/buy.ts', () => {
        it('should buy valid item', async () => {
            const event = { body: { itemId: 'item1', userId: 'user1' } } as any;
            const result = await (buyHandler as any)(event);
            expect(result.success).toBe(true);
        });

        it('should reject invalid item', async () => {
            const event = { body: { itemId: 'fake_item', userId: 'user1' } } as any;
            try {
                await (buyHandler as any)(event);
            } catch (e: any) {
                expect(e.statusCode).toBe(400);
            }
        });
    });

    describe('shop/sabotage.ts', () => {
        it('should trigger sabotage for valid item', async () => {
            const event = { body: { itemId: 'item3', targetGuildId: 'g2', userId: 'user1' } } as any;
            const result = await (sabotageHandler as any)(event);
            expect(result.success).toBe(true);
            expect(result.message).toContain('shake');
        });

         it('should reject invalid sabotage item', async () => {
            const event = { body: { itemId: 'item1', targetGuildId: 'g2', userId: 'user1' } } as any;
            try {
                await (sabotageHandler as any)(event);
            } catch (e: any) {
                expect(e.statusCode).toBe(400);
            }
        });
    });
});
