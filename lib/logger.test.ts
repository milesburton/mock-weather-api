import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Elysia } from 'elysia';
import { logRequests } from './logger';

describe('logRequests', () => {
  let consoleSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  it('logs the request and adds activity endpoint', async () => {
    const app = new Elysia().use(logRequests());

    // Test that the plugin is applied
    expect(app).toBeDefined();

    // Make a test request to trigger logging
    const _response = await app.handle(
      new Request('http://localhost/test?foo=bar', { method: 'POST' })
    );

    // Verify console.log was called with the right format
    expect(consoleSpy).toHaveBeenCalled();
    const logCall = consoleSpy.mock.calls[0][0];
    expect(logCall).toContain('POST');
    expect(logCall).toContain('/test');
  });

  it('provides activity log endpoint', async () => {
    const app = new Elysia().use(logRequests());

    // Make a request to log
    await app.handle(new Request('http://localhost/foo'));

    // Get activity log
    const activityResponse = await app.handle(
      new Request('http://localhost/api/activity')
    );

    const activities = await activityResponse.json();
    expect(Array.isArray(activities)).toBe(true);
    expect(activities.length).toBeGreaterThan(0);
    expect(activities[0]).toHaveProperty('time');
    expect(activities[0]).toHaveProperty('method');
    expect(activities[0]).toHaveProperty('path');
    expect(activities[0]).toHaveProperty('search');
  });

  it('limits activity log to MAX_LOG entries', async () => {
    const app = new Elysia().use(logRequests());

    // Make 105 requests (more than MAX_LOG of 100)
    for (let i = 0; i < 105; i++) {
      await app.handle(new Request(`http://localhost/test${i}`));
    }

    // Get activity log
    const activityResponse = await app.handle(
      new Request('http://localhost/api/activity')
    );

    const activities = await activityResponse.json();
    expect(activities.length).toBeLessThanOrEqual(100);
  });
});
