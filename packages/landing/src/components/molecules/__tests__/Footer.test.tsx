import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Footer from '../Footer';

const props = {
  name: 'NYT Games Companion',
  tagline: 'Browser extension · MIT',
  githubUrl: 'https://github.com/hieudoanm/@companion.nyt.games/workspace',
};

describe('Footer', () => {
  it('renders name, tagline, and footer nav links', () => {
    render(<Footer {...props} />);
    expect(screen.getByText(/NYT Games Companion/)).toBeInTheDocument();
    expect(screen.getByText(/browser extension/i)).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Footer' });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /github/i })).toHaveAttribute('href', props.githubUrl);
    expect(screen.getByRole('link', { name: /readme/i })).toHaveAttribute(
      'href',
      `${props.githubUrl}#readme`,
    );
  });
});
