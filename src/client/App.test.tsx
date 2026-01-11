import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

// Mock the hooks
vi.mock('./hooks/use-activity', () => ({
  useActivity: vi.fn(() => []),
}));

vi.mock('./hooks/use-version', () => ({
  useVersion: vi.fn(() => null),
}));

describe('App', () => {
  it('should render without crashing', () => {
    render(<App />);
    expect(screen.getByText('Home Weather Map')).toBeDefined();
  });

  it('should render header component', () => {
    render(<App />);
    expect(screen.getByText('Home Weather Map')).toBeDefined();
    expect(screen.getByText('API Monitor & Debugger')).toBeDefined();
  });

  it('should render activity section', () => {
    render(<App />);
    expect(screen.getByText('Live API Activity')).toBeDefined();
    expect(screen.getByText('Auto-refreshing')).toBeDefined();
  });

  it('should render footer', () => {
    render(<App />);
    expect(screen.getByText(/Showing last/)).toBeDefined();
  });

  it('should have correct layout classes', () => {
    const { container } = render(<App />);
    const mainDiv = container.firstChild;
    expect(mainDiv?.classList.contains('min-h-screen')).toBe(true);
  });
});
