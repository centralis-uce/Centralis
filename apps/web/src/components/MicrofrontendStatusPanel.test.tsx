import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MicrofrontendStatusPanel } from './MicrofrontendStatusPanel';

describe('MicrofrontendStatusPanel', () => {
  it('mounts the isolated Vue 3 status microfrontend iframe', () => {
    render(<MicrofrontendStatusPanel />);

    expect(screen.getByText('System Status & Announcements')).toBeInTheDocument();
    const iframe = screen.getByTitle('Centralis Vue 3 Status Microfrontend');
    expect(iframe).toBeInTheDocument();
    expect(iframe).toHaveAttribute('src', './mfe-status/index.html');
  });
});
