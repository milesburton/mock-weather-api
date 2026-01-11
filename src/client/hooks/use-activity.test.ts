import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useActivity } from './use-activity';
import type { Activity } from '../types';

describe('useActivity', () => {
  it('should fetch activity data on mount', async () => {
    const mockActivity: Activity[] = [
      {
        time: '2026-01-11T14:00:00.000Z',
        method: 'GET',
        path: '/api/test',
        search: '',
        headers: {},
        ip: '127.0.0.1',
      },
    ];

    global.fetch = vi.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve(mockActivity),
      })
    ) as any;

    const { result } = renderHook(() => useActivity());

    await waitFor(() => {
      expect(result.current.length).toBe(1);
    });

    expect(result.current[0].method).toBe('GET');
    expect(result.current[0].path).toBe('/api/test');
  });

  it('should handle fetch errors gracefully', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    global.fetch = vi.fn(() => Promise.reject(new Error('Network error'))) as any;

    const { result } = renderHook(() => useActivity());

    await waitFor(() => {
      expect(consoleError).toHaveBeenCalled();
    });

    expect(result.current).toEqual([]);
  });

  it('should start with empty array', () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve([]),
      })
    ) as any;

    const { result } = renderHook(() => useActivity());
    expect(Array.isArray(result.current)).toBe(true);
  });
});
