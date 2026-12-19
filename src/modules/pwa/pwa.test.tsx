import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { PwaStatusBanners } from './PwaStatusBanners';
import { usePwaStore } from './usePwaStore';

describe('PwaStatusBanners', () => {
  beforeEach(() => {
    usePwaStore.setState({
      isOnline: true,
      needRefresh: false,
      deferredPrompt: null,
      isInstalled: false,
      isIosSafari: false,
      bannerDismissed: false,
    });
  });

  it('shows offline reassurance banner when offline', () => {
    usePwaStore.setState({ isOnline: false });
    render(<PwaStatusBanners />);
    expect(screen.getByText(/you're offline/i)).toBeInTheDocument();
  });

  it('shows update available banner when needRefresh is true', () => {
    usePwaStore.setState({ needRefresh: true });
    render(<PwaStatusBanners />);
    expect(screen.getByRole('button', { name: /update available, reload/i })).toBeInTheDocument();
  });
});
