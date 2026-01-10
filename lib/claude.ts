// Claude (Anthropic) API client wrapper
// Usage: import { callClaude } from './lib/claude';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY || '',
});

export async function callClaude(prompt: string, options?: { model?: string; max_tokens?: number; }) {
  if (!anthropic.apiKey) throw new Error('CLAUDE_API_KEY not set');
  const response = await anthropic.messages.create({
    model: options?.model || 'claude-3-opus-20240229',
    max_tokens: options?.max_tokens || 256,
    messages: [
      { role: 'user', content: prompt }
    ]
  });
  return response.content;
}
