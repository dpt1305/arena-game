import { defineEventHandler, readBody, createError } from 'h3';
import crypto from 'crypto';
import { SECRET_KEY_FRONTEND } from '../utils/security';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { userId, gameId } = body;

  if (!userId || !gameId) {
    throw createError({ statusCode: 400, statusMessage: 'Missing required fields' });
  }

  const startTime = Date.now();
  // Instead of stateful DB, sign the start time and return it.
  const payload = `${userId}${gameId}${startTime}${SECRET_KEY_FRONTEND}`;
  const startHash = crypto.createHash('sha256').update(payload).digest('hex');

  try {
      return { success: true, startTime, startHash, message: 'Game started' };
  } catch (error) {
      throw createError({ statusCode: 500, statusMessage: 'Failed to start game' });
  }
});
