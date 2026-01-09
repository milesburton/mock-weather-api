import { Elysia } from 'elysia';

export const logRequests = () =>
  (app: Elysia) =>
    app.onRequest(({ request }) => {
      const url = new URL(request.url);
      const time = new Date().toISOString();
      console.log(`[${time}] ${request.method} ${url.pathname} ${url.search}`);
    });
