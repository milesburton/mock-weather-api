import type { Context } from 'elysia';

export async function logRequests(ctx: Context, next: () => Promise<void>) {
  const { method, path, query } = ctx;
  const time = new Date().toISOString();
  console.log(`[${time}] ${method} ${path} ${JSON.stringify(query)}`);
  await next();
}
