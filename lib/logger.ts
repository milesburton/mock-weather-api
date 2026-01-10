import type { Elysia } from 'elysia';

// In-memory activity log
const activityLog: Array<{
  time: string;
  method: string;
  path: string;
  search: string;
}> = [];
const MAX_LOG = 100;

export const logRequests = () =>
  (app: Elysia) =>
    app
      .onRequest(({ request }) => {
        const url = new URL(request.url);
        const time = new Date().toISOString();
        const entry = {
          time,
          method: request.method,
          path: url.pathname,
          search: url.search
        };
        activityLog.push(entry);
        if (activityLog.length > MAX_LOG) activityLog.shift();
        console.log(`[${time}] ${request.method} ${url.pathname} ${url.search}`);
      })
      .get('/api/activity', () => activityLog);
