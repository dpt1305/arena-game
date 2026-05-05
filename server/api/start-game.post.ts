import { defineEventHandler, readBody, createError } from 'h3';
import crypto from 'crypto';
import { SECRET_KEY_BACKEND } from '../utils/security';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { userId, gameId } = body;

  if (!userId || !gameId) {
    throw createError({ statusCode: 400, statusMessage: 'Missing required fields' });
  }

  const startTime = Date.now();
  // Sign start time using the BACKEND secret so clients cannot forge it
  const payload = `${userId}${gameId}${startTime}${SECRET_KEY_BACKEND}`;
  const startHash = crypto.createHash('sha256').update(payload).digest('hex');

  try {
      return { success: true, startTime, startHash, message: 'Game started' };
  } catch (error) {
      throw createError({ statusCode: 500, statusMessage: 'Failed to start game' });
  }
});
