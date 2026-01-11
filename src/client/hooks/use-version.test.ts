import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useVersion } from './use-version';
import type { Version } from '../types';

describe('useVersion', () => {
  it('should fetch version data on mount', async () => {
    const mockVersion: Version = {
      version: '1.0.0',
      commit: '38269ec',
      buildTime: '2026-01-11T14:00:00.000Z',
    };

    global.fetch = vi.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve(mockVersion),
      })
    ) as any;

    const { result } = renderHook(() => useVersion());

    await waitFor(() => {
      expect(result.current).not.toBeNull();
    });

    expect(result.current?.version).toBe('1.0.0');
    expect(result.current?.commit).toBe('38269ec');
  });

  it('should handle fetch errors gracefully', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    global.fetch = vi.fn(() => Promise.reject(new Error('Network error'))) as any;

    const { result } = renderHook(() => useVersion());

    await waitFor(() => {
      expect(consoleError).toHaveBeenCalled();
    });

    expect(result.current).toBeNull();
  });

  it('should start with null version', () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve({ version: '1.0.0', commit: 'abc', buildTime: new Date().toISOString() }),
      })
    ) as any;

    const { result } = renderHook(() => useVersion());
    expect(result.current).toBeNull();
  });
});
