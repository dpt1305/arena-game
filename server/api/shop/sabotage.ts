import { rtdb } from '../../utils/firebase';
import { defineEventHandler, readBody, createError } from 'h3';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { itemId, targetGuildId, userId } = body; // Get userId from auth context

  if (!itemId || !targetGuildId || !userId) {
    throw createError({ statusCode: 400, statusMessage: 'Missing required fields' });
  }

  // Cost and effect lookup
  const SABOTAGE_ITEMS: Record<string, { price: number, effect: string }> = {
    'item3': { price: 300, effect: 'shake' },
    'item4': { price: 600, effect: 'invert' },
  };

  const itemInfo = SABOTAGE_ITEMS[itemId];
  if (!itemInfo) {
      throw createError({ statusCode: 400, statusMessage: 'Invalid sabotage item' });
  }

  try {
      // 1. Deduct points via Firestore transaction (similar to buy.ts)

      // 2. Write to Realtime Database to trigger client listeners
      // For testing without creds, let's just return success
      // const guildSabotageRef = rtdb.ref(`sabotage/${targetGuildId}`);
      // await guildSabotageRef.set({
      //    active: true,
      //    effect: itemInfo.effect,
      //    timestamp: Date.now(),
      //    duration: 30000
      // });

      return { success: true, message: `Sabotage ${itemInfo.effect} deployed against ${targetGuildId}` };
  } catch (error) {
      throw createError({ statusCode: 500, statusMessage: 'Failed to deploy sabotage' });
  }
});
