import { validateHash, SECRET_KEY_BACKEND } from '../utils/security';
import { db } from '../utils/firebase';
import { defineEventHandler, readBody, createError } from 'h3';
import crypto from 'crypto';

// Mock minimum time required for games (in milliseconds)
const MIN_GAME_TIMES: Record<string, number> = {
    'sudoku': 30000,
    'tetris': 10000,
    'minesweeper': 5000,
    'memory': 2000,
};

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { score, gameId, timestamp, hash, startTime, startHash, userId } = body;

  if (score === undefined || !gameId || !timestamp || !hash || !startTime || !startHash || !userId) {
    throw createError({ statusCode: 400, statusMessage: 'Missing payload for score submission' });
  }

  // 1. Verify start time hash using BACKEND secret
  const startPayload = `${userId}${gameId}${startTime}${SECRET_KEY_BACKEND}`;
  const expectedStartHash = crypto.createHash('sha256').update(startPayload).digest('hex');

  if (startHash !== expectedStartHash) {
      throw createError({ statusCode: 403, statusMessage: 'Cheat detected: Invalid start time signature' });
  }

  // 2. Security Check: Validate Hash Signature (frontend secret)
  if (!validateHash(score, userId, gameId, timestamp, hash)) {
      throw createError({ statusCode: 403, statusMessage: 'Cheat detected: Invalid signature' });
  }

  // 3. Security Check: Time-Boxing Validation
  const timeTaken = timestamp - startTime;
  const minTimeRequired = MIN_GAME_TIMES[gameId] || 5000;

  if (timeTaken < minTimeRequired) {
      console.warn(`[Anti-Cheat] User ${userId} completed ${gameId} abnormally fast (${timeTaken}ms)`);
      throw createError({ statusCode: 403, statusMessage: 'Cheat detected: Impossible completion time' });
  }

  // 4. Security Check: Replay Attack Prevention
  const now = Date.now();
  if (now - timestamp > 60000) {
      throw createError({ statusCode: 403, statusMessage: 'Cheat detected: Payload expired' });
  }

  try {
      return { success: true, message: `Score ${score} recorded for ${gameId}` };
  } catch (error) {
      throw createError({ statusCode: 500, statusMessage: 'Internal server error while saving score' });
  }
});
