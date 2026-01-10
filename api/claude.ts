import { Elysia, t } from 'elysia';
import { callClaude } from '../lib/claude';

export const claudeRouter = new Elysia({ prefix: '/claude' })
  .post('/chat', async ({ body }) => {
    if (!body || typeof body.prompt !== 'string') {
      return { error: 'Missing prompt' };
    }
    try {
      const result = await callClaude(body.prompt);
      return { result };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, {
    body: t.Object({ prompt: t.String() })
  });
