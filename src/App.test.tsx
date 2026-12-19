import { render, screen } from '@testing-library/react';
import { App } from './App';
import { chars } from './test/fakeData/data';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('renders the list page inside the layout at "/"', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          info: {
            count: 1,
            pages: 1,
            next: null,
            prev: null,
          },
          results: chars,
        }),
    });
    vi.stubGlobal('fetch', fetchMock);
    render(<App />);

    await screen.findByRole('heading', { name: /characters/iu });

    expect(screen.getByRole('link', { name: /about/iu })).toBeInTheDocument();
    // No item is selected on first load (TASK.md, Feature 4).
    expect(screen.queryByText(/detail placeholder/iu)).not.toBeInTheDocument();
  });
});
