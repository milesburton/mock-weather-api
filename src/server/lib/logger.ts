import type { Elysia } from 'elysia';

const activityLog: Array<{
  time: string;
  method: string;
  path: string;
  search: string;
  headers: Record<string, string>;
  ip: string;
}> = [];
const MAX_LOG = 100;

const EXCLUDED_PATHS = ['/api/activity', '/api/version', '/', '/assets', '/swagger'];

const shouldLog = (pathname: string): boolean => {
  return !EXCLUDED_PATHS.some(p => pathname === p || pathname.startsWith(`${p}/`));
};

export const logRequests = () =>
  (app: Elysia) =>
    app
      .onRequest(({ request, server }) => {
        const url = new URL(request.url);
        if (!shouldLog(url.pathname)) return;

        const time = new Date().toISOString();
        const headers: Record<string, string> = {};
        for (const [key, value] of request.headers) {
          headers[key] = value;
        }
        // Check X-Forwarded-For first (for nginx proxy), then X-Real-IP, then server IP
        const ip = headers['x-forwarded-for']?.split(',')[0]?.trim() ||
                   headers['x-real-ip'] ||
                   server?.requestIP(request)?.address ||
                   'unknown';
        const entry = {
          time,
          method: request.method,
          path: url.pathname,
          search: url.search,
          headers,
          ip
        };
        activityLog.push(entry);
        if (activityLog.length > MAX_LOG) activityLog.shift();
        console.log(`[${time}] ${ip} ${request.method} ${url.pathname} ${url.search}`);
      })
      .get('/api/activity', () => activityLog);
