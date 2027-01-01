import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Navbar from '../Navbar';

const props = {
  name: 'NYT Games Companion',
  logoSrc: '/logo.svg',
  links: [
    { label: 'Docs', href: '/docs/' },
    { label: 'Downloads', href: '/downloads/' },
  ],
  githubUrl: 'https://github.com/hieudoanm/@companion.nyt.games/workspace',
};

describe('Navbar', () => {
  it('renders the brand and nav links', () => {
    render(<Navbar {...props} />);
    expect(screen.getByRole('link', { name: /NYT Games Companion/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /docs/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /downloads/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /github/i })).toHaveAttribute('href', props.githubUrl);
  });

  it('renders external links as anchors', () => {
    render(<Navbar {...props} links={[{ label: 'NYT', href: 'https://www.nytimes.com/games' }]} />);
    const link = screen.getByRole('link', { name: /^nyt$/i });
    expect(link).toHaveAttribute('href', 'https://www.nytimes.com/games');
  });

  it('renders dropdown groups when provided', () => {
    render(
      <Navbar
        {...props}
        groups={[{ label: 'Docs', items: [{ label: 'Guide', href: '/docs/' }] }]}
      />,
    );
    const toggle = screen.getByRole('button', { name: /docs/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(screen.getByRole('link', { name: /guide/i })).toBeInTheDocument();
  });

  it('toggles the dropdown closed on navigate', () => {
    render(
      <Navbar
        {...props}
        groups={[{ label: 'Docs', items: [{ label: 'Guide', href: '/docs/' }] }]}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /docs/i }));
    fireEvent.click(screen.getByRole('link', { name: /guide/i }));
    expect(screen.queryByRole('link', { name: /guide/i })).toBeNull();
  });
});
