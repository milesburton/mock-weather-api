import { describe, it, expect, vi } from 'vitest';
import { logRequests } from './logger';

const mockCtx = (method = 'GET', path = '/test', query = {}) => ({
  method,
  path,
  query
});

describe('logRequests', () => {
  it('logs the request and calls next', async () => {
    const ctx = mockCtx('POST', '/foo', { a: 1 });
    const next = vi.fn(async () => {});
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await logRequests(ctx, next);
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('POST /foo'));
    expect(next).toHaveBeenCalled();
    spy.mockRestore();
  });
});
