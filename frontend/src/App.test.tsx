import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('renders the dashboard title', () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [], meta: { page: 1, limit: 5, total: 0, totalPages: 1 } })
    }));
    render(<App />);
    expect(screen.getByText(/User management with MySQL/i)).toBeInTheDocument();
  });
});