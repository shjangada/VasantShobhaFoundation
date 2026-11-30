import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import NavBar from '../components/NavBar';

test('navigation exposes every top-level destination and marks the current page', () => {
  render(<MemoryRouter initialEntries={['/events']}><NavBar /></MemoryRouter>);
  const nav = screen.getByRole('navigation', { name: 'Primary' });
  ['Classes', 'Events', 'People', 'Get Involved', 'Contact'].forEach((l) => expect(nav).toHaveTextContent(l));
  expect(screen.getByRole('link', { name: 'Events' })).toHaveClass('is-active');
});
