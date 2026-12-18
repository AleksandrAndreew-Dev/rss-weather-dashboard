import { render, screen } from '@testing-library/react';
import { App } from './App';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works and that
// the router skeleton renders. Replace / expand with real behavior tests as you
// build the app (see TASK.md, Feature 8).
describe('App', () => {
  it('renders the list page inside the layout at "/"', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /characters/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /about/iu })).toBeInTheDocument();
    // No item is selected on first load (TASK.md, Feature 4).
    expect(screen.queryByText(/detail placeholder/iu)).not.toBeInTheDocument();
  });
});
