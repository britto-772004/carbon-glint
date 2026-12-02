import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from './render';

describe('docs page', () => {
  it('shows vertical sections with the Docker images and environment variables, for signed-out visitors', async () => {
    const { user, router } = renderApp('/docs');
    const tabs = await screen.findByRole('tablist', { name: 'Documentation sections' });
    expect(tabs).toHaveAttribute('aria-orientation', 'vertical');

    await user.click(screen.getByRole('tab', { name: 'Pull and run manually' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/docs/docker-run'));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('docker pull swsai2026/carbon-glint-api:latest');

    await user.click(screen.getByRole('tab', { name: 'Environment variables' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('SESSION_SECRET');

    await user.click(screen.getByRole('tab', { name: 'Quick start' }));
    expect(screen.getByRole('button', { name: 'Copy compose.yaml' })).toBeInTheDocument();
  });
});
