import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Footer } from './Footer';

describe('Footer', () => {
  it('should render activity count', () => {
    render(<Footer activityCount={5} version={null} />);
    expect(screen.getByText('Showing last 5 of 100 requests')).toBeDefined();
  });

  it('should render version information when provided', () => {
    const version = {
      version: '1.0.0',
      commit: '38269ec',
      buildTime: '2026-01-11T14:00:00.000Z',
    };

    render(<Footer activityCount={10} version={version} />);
    expect(screen.getByText('v1.0.0')).toBeDefined();
    expect(screen.getByText('38269ec')).toBeDefined();
  });

  it('should not render version when null', () => {
    const { container } = render(<Footer activityCount={0} version={null} />);
    expect(container.querySelector('.bg-slate-800\\/50')).toBeNull();
  });

  it('should format build time as locale string', () => {
    const version = {
      version: '1.0.0',
      commit: 'abc123',
      buildTime: '2026-01-11T14:30:00.000Z',
    };

    render(<Footer activityCount={5} version={version} />);
    const buildTime = new Date(version.buildTime).toLocaleString();
    expect(screen.getByText(buildTime)).toBeDefined();
  });
});
