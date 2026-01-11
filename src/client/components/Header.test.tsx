import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Header } from './Header';

describe('Header', () => {
  it('should render the header title', () => {
    render(<Header />);
    expect(screen.getByText('Home Weather Map')).toBeDefined();
  });

  it('should render the subtitle', () => {
    render(<Header />);
    expect(screen.getByText('API Monitor & Debugger')).toBeDefined();
  });

  it('should render Swagger API link', () => {
    render(<Header />);
    const link = screen.getByText('Swagger API');
    expect(link).toBeDefined();
    expect(link.closest('a')?.getAttribute('href')).toBe('/swagger');
  });

  it('should have correct link attributes', () => {
    render(<Header />);
    const link = screen.getByText('Swagger API').closest('a');
    expect(link?.getAttribute('target')).toBe('_blank');
    expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
  });
});
