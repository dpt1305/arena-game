import { defineEventHandler, getRequestIP, createError } from 'h3';

const ipRequestCounts = new Map<string, { count: number, resetTime: number }>();
const RATE_LIMIT = 5;
const WINDOW_MS = 60000;

export default defineEventHandler((event) => {
    if (event.node.req.url?.startsWith('/api/submit-score')) {
        const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown';
        const now = Date.now();

        const record = ipRequestCounts.get(ip);

        if (!record || now > record.resetTime) {
            ipRequestCounts.set(ip, { count: 1, resetTime: now + WINDOW_MS });
        } else {
            record.count++;
            if (record.count > RATE_LIMIT) {
                throw createError({
                    statusCode: 429,
                    statusMessage: 'Too Many Requests',
                    message: 'Rate limit exceeded. Please try again later.'
                });
            }
        }
    }
});
