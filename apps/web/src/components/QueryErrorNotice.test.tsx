import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { QueryErrorNotice } from './QueryErrorNotice';

describe('QueryErrorNotice', () => {
  it('renders nothing when there is no error', () => {
    const { container } = render(
      <QueryErrorNotice isError={false} hasCachedData={false} onRetry={vi.fn()} />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('tells the user cached data is being shown', () => {
    render(<QueryErrorNotice isError hasCachedData onRetry={vi.fn()} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Showing the last saved data');
  });

  it('calls onRetry when the user presses Retry', async () => {
    const onRetry = vi.fn();
    render(<QueryErrorNotice isError hasCachedData={false} onRetry={onRetry} />);
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
