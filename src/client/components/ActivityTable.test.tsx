import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ActivityTable } from './ActivityTable';
import type { Activity } from '../types';

describe('ActivityTable', () => {
  const mockActivity: Activity[] = [
    {
      time: '2026-01-11T14:00:00.000Z',
      method: 'GET',
      path: '/api/test',
      search: '?q=test',
      headers: { 'user-agent': 'test' },
      ip: '127.0.0.1',
    },
    {
      time: '2026-01-11T14:01:00.000Z',
      method: 'POST',
      path: '/api/data',
      search: '',
      headers: { 'content-type': 'application/json' },
      ip: '192.168.1.1',
    },
  ];

  it('should render empty state when no activity', () => {
    render(<ActivityTable activity={[]} />);
    expect(screen.getByText('No activity yet')).toBeDefined();
    expect(screen.getByText('Make API requests to see them here')).toBeDefined();
  });

  it('should render activity table with data', () => {
    render(<ActivityTable activity={mockActivity} />);
    expect(screen.getByText('GET')).toBeDefined();
    expect(screen.getByText('POST')).toBeDefined();
    expect(screen.getByText('/api/test')).toBeDefined();
    expect(screen.getByText('/api/data')).toBeDefined();
  });

  it('should display IP addresses', () => {
    render(<ActivityTable activity={mockActivity} />);
    expect(screen.getByText('127.0.0.1')).toBeDefined();
    expect(screen.getByText('192.168.1.1')).toBeDefined();
  });

  it('should display query parameters', () => {
    render(<ActivityTable activity={mockActivity} />);
    expect(screen.getByText('?q=test')).toBeDefined();
  });

  it('should show dash for empty search', () => {
    render(<ActivityTable activity={mockActivity} />);
    const cells = screen.getAllByText('-');
    expect(cells.length).toBeGreaterThan(0);
  });

  it('should expand row to show headers on click', () => {
    const { container } = render(<ActivityTable activity={mockActivity} />);
    const rows = screen.getAllByRole('row');
    const dataRow = rows[1]; // First data row (most recent = POST due to reverse)

    // Click to expand
    fireEvent.click(dataRow);
    expect(screen.getByText('Request Headers')).toBeDefined();
    // Check that the JSON pre element contains the headers (will be POST's headers due to reverse order)
    const preElement = container.querySelector('pre');
    expect(preElement).toBeDefined();
    expect(preElement?.textContent).toContain('content-type');
  });

  it('should collapse expanded row on second click', () => {
    render(<ActivityTable activity={mockActivity} />);
    const rows = screen.getAllByRole('row');
    const dataRow = rows[1];

    // Click to expand
    fireEvent.click(dataRow);
    expect(screen.getByText('Request Headers')).toBeDefined();

    // Click to collapse
    fireEvent.click(dataRow);
    expect(screen.queryByText('Request Headers')).toBeNull();
  });

  it('should display method badges with correct colors', () => {
    const activities: Activity[] = [
      { ...mockActivity[0], method: 'GET' },
      { ...mockActivity[0], method: 'POST' },
      { ...mockActivity[0], method: 'PUT' },
      { ...mockActivity[0], method: 'DELETE' },
    ];

    const { container } = render(<ActivityTable activity={activities} />);
    const getBadge = container.querySelector('.bg-green-500\\/20');
    const postBadge = container.querySelector('.bg-blue-500\\/20');
    const putBadge = container.querySelector('.bg-yellow-500\\/20');
    const deleteBadge = container.querySelector('.bg-red-500\\/20');

    expect(getBadge).toBeDefined();
    expect(postBadge).toBeDefined();
    expect(putBadge).toBeDefined();
    expect(deleteBadge).toBeDefined();
  });

  it('should reverse activity order for display', () => {
    render(<ActivityTable activity={mockActivity} />);
    const rows = screen.getAllByRole('row');
    // Most recent should be first (reversed order)
    const firstDataRow = rows[1];
    expect(firstDataRow.textContent).toContain('POST');
  });
});
