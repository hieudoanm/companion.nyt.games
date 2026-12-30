import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import HomePage from '../page';

describe('HomePage', () => {
  it('renders the hero, features and CTA', () => {
    render(<HomePage />);
    expect(screen.getByRole('heading', { name: /a better nyt games/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /get the extension/i })).toHaveAttribute(
      'href',
      '/downloads',
    );
    expect(screen.getByRole('link', { name: /play today's games/i })).toHaveAttribute(
      'href',
      'https://www.nytimes.com/games/',
    );
    expect(screen.getByText(/game pages, enhanced/i)).toBeInTheDocument();
    expect(screen.getByText(/stats and streaks, local/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /what’s inside/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /ready when you are/i })).toBeInTheDocument();
  });
});
