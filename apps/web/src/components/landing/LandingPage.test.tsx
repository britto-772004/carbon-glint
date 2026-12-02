import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/render';
import { LandingPage } from './LandingPage';

describe('LandingPage', () => {
  it('offers signed-out visitors a demo booking and the docs, with no sign-in or sign-up buttons', async () => {
    const onBookDemo = vi.fn();
    const { user } = renderWithProviders(<LandingPage isSignedIn={false} appPath="/login" onBookDemo={onBookDemo} />);
    const header = screen.getByRole('banner');
    await user.click(within(header).getByRole('button', { name: 'Book a demo' }));
    expect(onBookDemo).toHaveBeenCalled();
    expect(within(header).getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs');
    for (const name of ['Sign in', 'Get started', 'Start with your work email', 'I already have an account'])
      expect(screen.queryByRole('link', { name })).not.toBeInTheDocument();
  });

  it('sends signed-in users straight to their workspace', () => {
    renderWithProviders(<LandingPage isSignedIn appPath="/app/dashboard" />);
    const links = screen.getAllByRole('link', { name: 'Open workspace' });
    expect(links.length).toBeGreaterThan(0);
    links.forEach((l) => expect(l).toHaveAttribute('href', '/app/dashboard'));
    expect(screen.queryByRole('button', { name: 'Book a demo' })).not.toBeInTheDocument();
  });

  it('explains the flow in order', () => {
    renderWithProviders(<LandingPage isSignedIn={false} appPath="/login" />);
    const flow = screen.getByRole('list', { name: 'How Carbon Glint works' });
    expect(within(flow).getAllByRole('listitem')).toHaveLength(5);
  });

  it('only links to sections that exist on the page', () => {
    renderWithProviders(<LandingPage isSignedIn={false} appPath="/login" />);
    const nav = screen.getByRole('navigation', { name: 'Page sections' });
    within(nav)
      .getAllByRole('link')
      .forEach((l) => {
        const id = l.getAttribute('href')?.slice(1) ?? '';
        expect(document.getElementById(id), `#${id}`).not.toBeNull();
      });
  });

  it('answers the FAQ', () => {
    renderWithProviders(<LandingPage isSignedIn={false} appPath="/login" />);
    expect(screen.getByRole('button', { name: 'Does the AI make up the numbers?' })).toBeInTheDocument();
  });
});
